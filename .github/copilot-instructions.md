# Copilot Instructions

## 現在のリポジトリ状態

- 現在の追跡対象ファイルは最小構成で、`README.md` はリポジトリ名のみ、`package.json`・アプリ本体・CI・テスト設定はまだコミットされていません。
- 実装済みのソースが追加されるまでは、想定ディレクトリ構成と責務分割の一次情報として `directory-sample.yaml` を参照してください。

## ビルド・テスト・lint

- 現在のツリーには、ビルド・テスト・lint の実行コマンドや単体テスト/単一 spec 実行方法はまだ定義されていません。
- `npm run build`、`npm test`、`npx playwright test` などを前提にせず、まず `package.json` と関連設定ファイルの有無を確認してください。

## 高レベルアーキテクチャ

`directory-sample.yaml` から読み取れる想定構成は、Next.js + Shopify による B2C 向けヘッドレス EC です。

- `src/app/` は App Router のエントリポイントで、トップ、商品一覧/詳細、カート、法務、SEO 関連ルートを持つ想定です。
- `src/components/` は再利用 UI をドメイン単位で配置し、`layout`、`product`、`cart`、`search`、`analytics` に分かれる想定です。
- `src/features/` はクライアント側の状態管理と hooks を持ち、特にカート状態と検索クエリ管理を担当する想定です。
- `src/lib/shopify/` は Shopify Storefront API との境界で、client/config/types に加えて products・cart などのドメイン別ヘルパーを持つ想定です。
- SEO、分析、法務ページ、CI、デプロイ、Playwright E2E はページ実装に埋め込まず、独立した責務として分離する前提です。

## このリポジトリ固有の慣例

- `directory-sample.yaml` にある責務分割を維持してください。ページは `src/app`、再利用 UI は `src/components`、機能単位の状態管理は `src/features`、外部 API 連携は `src/lib` に置く前提です。
- Shopify 連携は `src/lib/shopify/` に閉じ込め、Storefront API 呼び出しをページや表示用コンポーネントへ直接書かないでください。
- カート、検索、商品詳細のような機能は、候補ファイル名どおりにドメイン別で拡張してください。共通化より先に責務の境界を崩さないことを優先します。
- E2E テストは `tests/e2e/` 配下で機能フロー単位に持つ想定です。特に cart / checkout は独立した主要フローとして扱ってください。
