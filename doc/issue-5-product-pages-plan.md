# Issue #5 商品一覧・商品詳細ページ 実装計画

## 問題と方針

Issue #5 を基準に、`/products` の商品一覧ページと `/products/[handle]` の商品詳細ページを Next.js App Router で実装する。既存コードはホーム画面と共通レイアウト、Shopify 接続の基礎だけが整っているため、今回の実装では **Shopify 商品取得層の追加** と **商品表示 UI の新設** と **ルーティング/SEO の接続** を一貫して進める。

## 現状分析

- `src/app` は `/` のみ実装済みで、`/products` と `/products/[handle]` は未作成。
- `src/components/layout` の `Header` / `Footer` は存在するが、商品表示用コンポーネント群は未作成。
- `src/lib/shopify` には `config.ts` `client.ts` `types.ts` があり、Storefront API への汎用 GraphQL リクエスト基盤はある。
- 商品一覧/詳細向けのクエリ、型整形、ページネーション、在庫/バリエーション取得の専用処理は未実装。
- `npm run lint` / `npm run typecheck` / `npm run build` は現状成功しており、土台は安定している。

## 実装アプローチ

1. `src/lib/shopify/products.ts` を追加し、商品一覧取得・商品詳細取得・カーソルページネーション・UI 向けデータ整形を集約する。
2. `src/components/product/` に商品一覧・カード・詳細・ギャラリー・バリエーション選択 UI を分割し、ページ側はデータ取得と構成に集中させる。
3. `src/app/products/page.tsx` は Shopify のカーソルベース API に合わせて `searchParams` でページネーションを扱い、商品グリッドと前後移動 UI を描画する。
4. `src/app/products/[handle]/page.tsx` は handle で商品を取得し、画像・価格・説明・在庫状態・バリエーション選択を表示する。
5. SEO の基本対応として一覧/詳細の `metadata`、存在しない handle の `notFound()`、最低限の空状態/エラー表現を整える。

## Todo

1. 商品一覧/詳細で使う Shopify レスポンス形状と UI 用データモデルを定義する。
2. `src/lib/shopify/products.ts` に商品一覧取得・商品詳細取得・ページネーション補助を実装する。
3. `src/components/product/ProductGrid.tsx` と `ProductCard.tsx` を作成し、一覧表示の見た目を組み立てる。
4. `src/components/product/ProductDetail.tsx` `ProductGallery.tsx` `VariantSelector.tsx` を作成し、詳細表示を組み立てる。
5. `src/app/products/page.tsx` を追加し、商品一覧取得・ページネーション・空状態を接続する。
6. `src/app/products/[handle]/page.tsx` を追加し、商品詳細取得・`notFound()`・基本 SEO を接続する。
7. lint / typecheck / build を再実行し、Issue #5 の実装が既存基盤を壊していないことを確認する。

## 注意点

- カート追加や Checkout 遷移は Issue #6 の責務とし、この計画では対象外とする。
- 検索・絞り込み・並び替えは Issue #7 の責務とし、一覧ページはまず基本のページネーションと商品表示に絞る。
- Storefront API 呼び出しは `src/lib/shopify/` に閉じ込め、`page.tsx` や表示コンポーネントに直接 GraphQL を書かない。
- バリエーション選択は将来のカート連携に備えて UI と選択状態を分離し、必要なら最小の client component に限定する。
