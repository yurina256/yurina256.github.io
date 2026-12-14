# microCMS セットアップ手順（日記管理）

このサイトは **Astro + microCMS** で構築されています。
microCMS の環境変数が未設定の間は `src/data/fallbackDiaries.ts` の既存3記事を表示し、環境変数を設定すると microCMS の `diary` API から記事を取得して静的ビルドします。

---

## 1. microCMS で API を作成する

1. [microCMS](https://microcms.io/) でサービスを作成（Hobby プランで無料）。
2. 新しい API を作成する：
   - **API名**: 日記
   - **エンドポイント**: `diary`
   - **APIの型**: リスト形式
3. 以下のスキーマ（フィールド）を追加する：

| フィールドID | 表示名 | 種類 | 必須 | 説明 |
| :--- | :--- | :--- | :---: | :--- |
| `title` | タイトル | テキストフィールド | 〇 | 記事タイトル |
| `slug` | URLスラッグ | テキストフィールド | 任意 | `/diary/{slug}/` に使われる文字列（空なら microCMS のコンテンツID） |
| `publishedDate` | 日付 | 日時 | 任意 | 表示・並び替え用の日付（空なら公開日時を使用） |
| `body` | 本文 | リッチエディタ（またはテキストエリア） | 任意 | 通常日記の本文、または暗号化日記の平文 |
| `isEncrypted` | クイズで暗号化する | 真偽値 | 任意 | `true` にするとビルド時に自動で PBKDF2 + AES-CTR 暗号化される |
| `quizLabel` | クイズ種別 | テキストフィールド（またはセレクト） | 任意 | 例: `くそなぞなぞ` / `くそ判じ絵` |
| `quizDifficulty` | 難易度 | テキストフィールド（またはセレクト） | 任意 | 例: `★☆☆☆☆` 〜 `★★★★★` |
| `quizQuestion` | 問題文 | テキストエリア | 任意 | テキストクイズの問題文 |
| `quizImage` | クイズ画像 | 画像 | 任意 | 判じ絵などの問題画像 |
| `quizAnswer` | クイズの答え | テキストフィールド | 任意 | **ビルド時の暗号化キーのみに使用**（出力HTMLやGitには一切含まれません） |
| `prebuiltCiphertext` | 作成済み暗号文 | テキストエリア | 任意 | 既存記事の暗号文（Base64）をそのまま流用したい場合のみ入力 |

> [!TIP]
> **通常日記の書き方**: `title`, `publishedDate`, `body` を入力し、`isEncrypted` を OFF（未設定）のまま公開するだけです。
>
> **暗号化日記の書き方**: `isEncrypted` を ON にして、`body`（平文）、`quizLabel`、`quizDifficulty`、`quizQuestion` または `quizImage`、`quizAnswer`（答え）を入力して公開します。ビルド時に自動で暗号化されます。

---

## 2. ローカル開発で接続する

1. `.env.example` を `.env` にコピーする。
2. microCMS の「サービス設定 > APIキー」から値をコピーして `.env` に記入する：

```env
MICROCMS_SERVICE_DOMAIN=your-service-domain
MICROCMS_API_KEY=your-api-key
MICROCMS_DIARY_ENDPOINT=diary
```

3. 開発サーバーを起動して確認する：

```bash
npm run dev
```

---

## 3. GitHub Pages への自動デプロイ設定

1. GitHub リポジトリの **Settings > Secrets and variables > Actions** を開く。
2. **Repository secrets** に以下を登録する：
   - `MICROCMS_SERVICE_DOMAIN`
   - `MICROCMS_API_KEY`
3. （任意・おすすめ）microCMS の公開ボタンで自動再ビルドしたい場合：
   - microCMS の `diary` API 設定 > **Webhook** > **GitHub Actions** を追加。
   - 対象リポジトリと GitHub Personal Access Token（`repo` 権限）を設定し、イベントタイプを `microcms_updated` にする。
   - `.github/workflows/static.yml` はすでに `repository_dispatch` (`types: [microcms_updated]`) に対応済みです。
