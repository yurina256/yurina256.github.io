export const DEFAULT_QUIZ_SALT = 'yurina_quiz_salt_2026';
export const DEFAULT_PBKDF2_ITERATIONS = 250000;

/**
 * 既存のクイズ復号ロジックと完全互換の正規化処理:
 * 前後の余白除去・英小文字化・全角カタカナ→ひらがな変換
 */
export function normalizeQuizAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\u30a1-\u30f6]/g, (match) =>
      String.fromCharCode(match.charCodeAt(0) - 0x60),
    );
}

/**
 * microCMS のリッチエディタ HTML が渡された場合に、
 * 復号後テキストとして読みやすいプレーンテキストへ変換する。
 */
export function htmlToPlainText(input: string): string {
  if (!/<[a-z][\s\S]*>/i.test(input)) {
    return input.trim();
  }

  return input
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6]|blockquote)>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64.trim());
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveAesCtrKey(
  normalizedKeyword: string,
  salt: string,
  iterations: number,
  usages: KeyUsage[],
): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const baseKey = await globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(normalizedKeyword),
    'PBKDF2',
    false,
    ['deriveKey'],
  );

  return globalThis.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: encoder.encode(salt),
      iterations,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-CTR', length: 256 },
    false,
    usages,
  );
}

/**
 * ビルド時に平文を PBKDF2 + AES-CTR で暗号化し、Base64 文字列を返す。
 * 既存のブラウザ復号処理（counter 16 byte + ciphertext）と互換。
 */
export async function encryptDiaryText(
  plainText: string,
  answer: string,
  salt = DEFAULT_QUIZ_SALT,
  iterations = DEFAULT_PBKDF2_ITERATIONS,
): Promise<string> {
  const normalized = normalizeQuizAnswer(answer);
  if (!normalized) {
    throw new Error('暗号化日記の正解キーワード (quizAnswer) が空です。');
  }

  const key = await deriveAesCtrKey(normalized, salt, iterations, ['encrypt']);
  const counter = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const encrypted = await globalThis.crypto.subtle.encrypt(
    { name: 'AES-CTR', counter, length: 64 },
    key,
    new TextEncoder().encode(plainText),
  );

  const combined = new Uint8Array(counter.length + encrypted.byteLength);
  combined.set(counter, 0);
  combined.set(new Uint8Array(encrypted), counter.length);

  return uint8ArrayToBase64(combined);
}

/**
 * テスト・検証用の復号関数
 */
export async function decryptDiaryText(
  encryptedBase64: string,
  answer: string,
  salt = DEFAULT_QUIZ_SALT,
  iterations = DEFAULT_PBKDF2_ITERATIONS,
): Promise<string> {
  const raw = base64ToUint8Array(encryptedBase64);
  if (raw.length < 17) return '';

  const counter = raw.slice(0, 16);
  const data = raw.slice(16);
  const normalized = normalizeQuizAnswer(answer);
  const key = await deriveAesCtrKey(normalized, salt, iterations, ['decrypt']);

  const decrypted = await globalThis.crypto.subtle.decrypt(
    { name: 'AES-CTR', counter, length: 64 },
    key,
    data,
  );

  return new TextDecoder('utf-8', { fatal: false }).decode(decrypted);
}
