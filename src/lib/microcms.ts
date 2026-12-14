import { createClient, type MicroCMSImage, type MicroCMSListContent } from 'microcms-js-sdk';
import {
  DEFAULT_PBKDF2_ITERATIONS,
  DEFAULT_QUIZ_SALT,
  encryptDiaryText,
  htmlToPlainText,
} from './crypto';
import { fallbackDiaries } from '../data/fallbackDiaries';

export interface MicroCmsDiary extends MicroCMSListContent {
  title: string;
  /** URLスラッグ（任意。未入力なら microCMS のコンテンツID を使用） */
  slug?: string;
  /** 表示用の日付（任意。未入力なら publishedAt / createdAt を使用） */
  publishedDate?: string;
  /** 本文（通常日記はリッチエディタHTML/テキスト、暗号化日記はビルド時に暗号化される平文） */
  body?: string;
  /** true にするとクイズ復号が必要な暗号化日記になる */
  isEncrypted?: boolean;
  /** クイズの種別ラベル (例: くそなぞなぞ / くそ判じ絵) */
  quizLabel?: string | string[];
  /** 難易度表記 (例: ★★★☆☆) */
  quizDifficulty?: string | string[];
  /** クイズの問題文（任意） */
  quizQuestion?: string;
  /** クイズ用の画像（任意） */
  quizImage?: MicroCMSImage;
  /** クイズの正解（ビルド時暗号化のみに使用し、出力HTMLには絶対に含めない） */
  quizAnswer?: string;
  /** 既に生成済みの暗号文（Base64）をそのまま使う場合の任意フィールド */
  prebuiltCiphertext?: string;
  /** ソルト上書き用（任意） */
  quizSalt?: string;
  /** PBKDF2反復回数上書き用（任意） */
  quizIterations?: number;
}

interface ResolvedDiaryBase {
  slug: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
}

export interface PlainDiary extends ResolvedDiaryBase {
  kind: 'plain';
  bodyHtml: string;
  isHtml: boolean;
}

export interface EncryptedDiary extends ResolvedDiaryBase {
  kind: 'encrypted';
  quizLabel: string;
  quizDifficulty: string;
  quizQuestion: string;
  quizImageUrl: string;
  ciphertext: string;
  salt: string;
  iterations: number;
}

export type ResolvedDiary = PlainDiary | EncryptedDiary;

function pickSingle(value?: string | string[]): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

function toIsoDate(raw?: string): string {
  if (!raw) return '1970-01-01';
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) {
    return raw.trim();
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return '1970-01-01';
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(parsed);
}

export function formatJapaneseDate(isoDate: string): string {
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return isoDate;
  const [, year, month, day] = match;
  return `${year}年${Number(month)}月${Number(day)}日`;
}

function getMicroCmsConfig() {
  const serviceDomain = import.meta.env.MICROCMS_SERVICE_DOMAIN || '';
  const apiKey = import.meta.env.MICROCMS_API_KEY || '';
  const endpoint = import.meta.env.MICROCMS_DIARY_ENDPOINT || 'diary';

  return { serviceDomain: serviceDomain.trim(), apiKey: apiKey.trim(), endpoint: endpoint.trim() };
}

async function resolveDiaryItem(item: MicroCmsDiary): Promise<ResolvedDiary> {
  const slug = (item.slug?.trim() || item.id).replace(/^\/+|\/+$/g, '');
  const date = toIsoDate(item.publishedDate || item.publishedAt || item.createdAt);

  if (item.isEncrypted) {
    const salt = item.quizSalt?.trim() || DEFAULT_QUIZ_SALT;
    const iterations =
      typeof item.quizIterations === 'number' && item.quizIterations >= 10000
        ? item.quizIterations
        : DEFAULT_PBKDF2_ITERATIONS;

    let ciphertext = item.prebuiltCiphertext?.trim() || '';
    if (!ciphertext) {
      const plainText = htmlToPlainText(item.body ?? '');
      const answer = item.quizAnswer?.trim() || '';
      if (!plainText || !answer) {
        throw new Error(
          `暗号化日記 "${item.title}" (${slug}) は prebuiltCiphertext、または body と quizAnswer の両方が必須です。`,
        );
      }
      ciphertext = await encryptDiaryText(plainText, answer, salt, iterations);
    }

    return {
      kind: 'encrypted',
      slug,
      title: item.title,
      date,
      quizLabel: pickSingle(item.quizLabel) || 'くそなぞなぞ',
      quizDifficulty: pickSingle(item.quizDifficulty),
      quizQuestion: item.quizQuestion?.trim() || '',
      quizImageUrl: item.quizImage?.url || '',
      ciphertext,
      salt,
      iterations,
    };
  }

  const rawBody = item.body ?? '';
  const isHtml = /<[a-z][\s\S]*>/i.test(rawBody);

  return {
    kind: 'plain',
    slug,
    title: item.title,
    date,
    bodyHtml: rawBody,
    isHtml,
  };
}

let cachedDiaries: Promise<ResolvedDiary[]> | null = null;

const PINNED_SLUGS = new Set(['tutorial']);

function sortDiaries(diaries: ResolvedDiary[]): ResolvedDiary[] {
  return [...diaries].sort((a, b) => {
    const aPinned = PINNED_SLUGS.has(a.slug);
    const bPinned = PINNED_SLUGS.has(b.slug);
    if (aPinned !== bPinned) return aPinned ? -1 : 1;
    return b.date.localeCompare(a.date);
  });
}

/**
 * microCMS から日記一覧を取得し、暗号化フラグが立っている記事はビルド時に暗号化する。
 * 環境変数が未設定の場合は、既存日記のフォールバックデータを返す。
 */
export function getAllDiaries(): Promise<ResolvedDiary[]> {
  if (cachedDiaries) return cachedDiaries;

  cachedDiaries = (async () => {
    const { serviceDomain, apiKey, endpoint } = getMicroCmsConfig();

    if (!serviceDomain || !apiKey) {
      console.warn(
        '[diary] MICROCMS_SERVICE_DOMAIN / MICROCMS_API_KEY が未設定のため、フォールバック日記データを使用します。',
      );
      return sortDiaries(fallbackDiaries);
    }

    const client = createClient({ serviceDomain, apiKey });
    const items = await client.getAllContents<MicroCmsDiary>({
      endpoint,
      queries: {
        orders: '-publishedDate,-publishedAt',
      },
    });

    const resolved = await Promise.all(items.map(resolveDiaryItem));
    return sortDiaries(resolved);
  })();

  return cachedDiaries;
}
