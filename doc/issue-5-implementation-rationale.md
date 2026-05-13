# Issue #5 実装の設計意図

## 概要

Issue #5「商品一覧・商品詳細ページ」の実装では、**責務分割の徹底** と **将来の拡張性** を重視し、以下の 3 つの層を明確に分離しました。

---

## 1. Shopify 連携層（`src/lib/shopify/products.ts`）の設計意図

### 目的
- Shopify Storefront API との境界を一元管理
- ページやコンポーネント側から GraphQL クエリを直接書かない
- UI 層の変化が API 層に影響しない構造

### 主な設計決定

#### 1.1 型の二層構造
```
ShopifyProduct（API レスポンス形状）
     ↓
UIProduct（UI 層向けデータモデル）
```

**理由**：
- Shopify API の応答形状が変わってもコンポーネントに影響を与えない
- UI 層は自分たちに必要なフィールドだけに専念できる
- 変換ロジック（`normalizeProduct` など）を一箇所に集約

#### 1.2 ページネーション補助関数
- `getNextPageCursor()` / `getPreviousPageCursor()` を分離
- ページ層が pageInfo から直接カーソルを取得しない

**理由**：
- ページネーションロジックの変更がページコンポーネントに波及しない
- 次ページ/前ページの判定ロジックが一元化される

#### 1.3 エラーハンドリング
- `getProductByHandle()` で null 返却（404 処理はページ側）
- API 呼び出しのエラーログは lib 層で捕捉

**理由**：
- HTTP レスポンスの責務（404 か 500 か）はページ層が判断
- lib 層は「データの有無」だけを表現

---

## 2. UI コンポーネント層の設計意図

### 目的
- ページ層から表示ロジックを分離
- 再利用性を最大化
- 将来の State 管理（Redux など）への拡張に備える

### 各コンポーネントの役割

#### 2.1 `ProductCard.tsx`
**責務**：一覧内の単一商品表示

- 画像、タイトル、価格、在庫状態を表示
- 詳細ページへのリンク機能
- ホバー時の視覚フィードバック

**実装の工夫**：
- 商品データ（`UIProduct`）のみを受け取る
- 選択状態や購入ロジックは持たない（Issue #6 で扱う）
- 画像に `next/image` を使用して最適化

#### 2.2 `ProductGrid.tsx`
**責務**：複数の ProductCard をグリッド配置

- Tailwind CSS でレスポンシブ対応（モバイル: 2列 → デスクトップ: 4列）
- 均等な間隔管理

**実装の工夫**：
- ページネーションロジック無し（データリスト化の責務のみ）
- 将来的に ProductCard を別の表示方式に置き換え可能

#### 2.3 `ProductGallery.tsx`
**責務**：商品画像の複数表示と切り替え

- メイン画像とサムネイル一覧
- クライアント側で画像選択状態を管理

**実装の工夫**：
- 画像配列を受け取り、内部で選択インデックスを管理
- `'use client'` 指定で必要な範囲だけをクライアントコンポーネント化

#### 2.4 `VariantSelector.tsx`
**責務**：バリエーション（サイズ、色など）の選択 UI

- 商品のバリエーション情報から選択肢を動的に生成
- 在庫状態に応じた選択可否制御

**実装の工夫**：
- `selectedOptions` をパースしてオプション名と値を抽出
- 親から `onSelectVariant` コールバックを受け取り、状態は親管理
- **状態と UI を分離** → Issue #6（カート機能）で状態管理戦略を決めやすい

#### 2.5 `ProductDetail.tsx`
**責務**：詳細ページのメインコンテンツ

- ギャラリー、商品名、説明、価格、バリエーション選択
- 選択中のバリエーション表示

**実装の工夫**：
- UI コンポーネント間の連携は `ProductDetail` 内で完結
- ページ層はこのコンポーネントを配置するだけ

---

## 3. ページ層の設計意図

### 目的
- データ取得と SEO メタデータの管理
- ルーティングと 404 処理
- SSR/SSG の適切な選択

### 各ページの実装

#### 3.1 `/products/page.tsx`（一覧ページ）
**責務**：
- Shopify から商品リストを取得
- ページネーション用のカーソルを URL に含める
- 空状態の表示

**実装の工夫**：

```typescript
// searchParams は Promise で受け取る（Next.js 15+）
async function ProductsContent({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const { after, before } = params;
  // ...
}
```

- **非同期 searchParams**：Next.js 15 以降のベストプラクティス
- **error boundary の最小化**：ページネーション周りのエラーはユーザーに透過的に処理

#### 3.2 `/products/[handle]/page.tsx`（詳細ページ）
**責務**：
- handle に基づいて商品詳細を取得
- 存在しない商品は `notFound()` で処理
- メタデータを動的に生成（OGP）

**実装の工夫**：

```typescript
// generateMetadata で OGP を設定
export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { handle } = await params;
  const product = await getProductByHandle(handle);
  // ...SNS シェアで画像やタイトルが表示される
}

// generateStaticParams で静的生成対象を指定
export async function generateStaticParams() {
  if (!process.env.SHOPIFY_STORE_DOMAIN) {
    return []; // ビルド環境に API 認証がない場合はスキップ
  }
  // ...
}
```

- **ビルド時 API 呼び出しへの堅牢性**：環境変数チェックでビルド失敗を防止
- **OGP の完全性**：SNS シェア時に画像・説明が正しく表示される

---

## 4. 責務分割による利点

### アーキテクチャ図

```
Page Layer（ルーティング・データ取得・SEO）
  ↓
  ├─ ProductDetail（詳細表示の構成）
  │   ├─ ProductGallery（画像管理）
  │   ├─ VariantSelector（選択 UI）
  │   └─ [UI 状態管理]
  │
  └─ ProductGrid（グリッド配置）
      └─ ProductCard（単一商品表示）

Lib Layer（Shopify API・データ変換）
```

### 各層の独立性

| 層 | 変更内容の例 | 波及範囲 |
|---|---|---|
| **Shopify API** | クエリフィールド追加 | `products.ts` のみ |
| **UI 表示** | ProductCard の見た目変更 | ProductCard.tsx のみ |
| **ページネーション** | オフセット方式に変更 | `page.tsx` と `products.ts` |
| **状態管理** | Redux/Zustand 導入 | `ProductDetail.tsx` の `useState` を置き換え |

---

## 5. 将来の拡張性への備え

### Issue #6（カート機能）への準備
- バリエーション選択状態を **親コンポーネント（ProductDetail）で管理**
- カート追加時に `selectedVariantId` を必要な層に渡すだけで連携可能
- グローバル状態管理への移行時、`ProductDetail` の `useState` を置き換えるだけ

### Issue #7（検索・絞り込み）への準備
- 商品一覧の取得ロジックは `getProducts()` に集約
- 将来的に `getProducts({ search: query, category: tag })` に拡張可能
- ページコンポーネント側の変更は最小限

### SEO・分析の拡張
- `metadata` 関数で OGP を完全に管理
- 将来 Google Analytics や Vercel Analytics を追加する際、ページ層に集約可能

---

## 6. 開発規約との整合性

計画書の「注意点」を実装に落とし込んだ結果：

✅ **Storefront API 呼び出しは `src/lib/shopify/` に閉じ込めた**
- ページやコンポーネントに GraphQL クエリなし

✅ **バリエーション選択は UI と選択状態を分離**
- `VariantSelector` は UI のみ
- 状態管理は親（`ProductDetail`）で

✅ **カート機能は対象外**
- ボタンは disabled で表示、Issue #6 で実装

✅ **検索・絞り込みは対象外**
- ページネーションのみの実装
- Issue #7 で拡張

---

## まとめ

この実装は **短期的な要件の達成** と **長期的な拡張性** のバランスを取りました。

- **責務分割により**、各層が独立して変更可能
- **型システムを活用して**、API と UI の仲介を型安全に
- **未実装の機能は明確に留保して**、将来の課題を明確化

これにより Issue #5 の完成後、Issue #6・#7 の実装がスムーズに進められる基盤が整いました。
