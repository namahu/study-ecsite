import type { Metadata } from 'next';
import Link from 'next/link';
import { getProducts, getNextPageCursor, getPreviousPageCursor } from '@/lib/shopify/products';
import { ProductGrid } from '@/components/product/ProductGrid';

export const metadata: Metadata = {
  title: 'Products',
  description: 'Browse our collection of products',
};

interface ProductsPageProps {
  searchParams: Promise<{ after?: string; before?: string }>;
}

/**
 * 商品一覧ページ
 * - レスポンスのサーバーコンポーネント
 * - カーソルベースのページネーション
 * - 空状態表示
 */
async function ProductsContent({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const { after, before } = params;

  let productList;
  try {
    productList = await getProducts(12, after, before);
  } catch (error) {
    console.error('Failed to fetch products:', error);
    return (
      <div className="min-h-screen bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-red-600">
            Failed to load products. Please try again later.
          </p>
        </div>
      </div>
    );
  }

  const { products, pageInfo } = productList;

  // ページネーション用のカーソルを取得
  const nextCursor = getNextPageCursor(pageInfo);
  const previousCursor = getPreviousPageCursor(pageInfo);

  return (
    <div className="min-h-screen bg-white py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ページタイトル */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900">Products</h1>
          <p className="mt-4 text-lg text-gray-600">
            Explore our collection of quality products
          </p>
        </div>

        {/* 商品一覧 */}
        {products.length > 0 ? (
          <>
            <ProductGrid products={products} />

            {/* ページネーション */}
            <div className="mt-12 flex items-center justify-between gap-4">
              {/* 前ページリンク */}
              {previousCursor ? (
                <Link
                  href={`/products?before=${encodeURIComponent(previousCursor)}`}
                  className="rounded-lg bg-gray-200 px-6 py-2 font-medium text-gray-900 transition-colors hover:bg-gray-300"
                >
                  ← Previous
                </Link>
              ) : (
                <div />
              )}

              {/* ページ情報 */}
              <p className="text-sm text-gray-600">
                Showing {products.length} products
              </p>

              {/* 次ページリンク */}
              {nextCursor ? (
                <Link
                  href={`/products?after=${encodeURIComponent(nextCursor)}`}
                  className="rounded-lg bg-blue-600 px-6 py-2 font-medium text-white transition-colors hover:bg-blue-700"
                >
                  Next →
                </Link>
              ) : (
                <div />
              )}
            </div>
          </>
        ) : (
          /* 空状態 */
          <div className="text-center">
            <p className="text-lg text-gray-600">No products found.</p>
            <Link
              href="/"
              className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition-colors hover:bg-blue-700"
            >
              Back to Home
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  return <ProductsContent searchParams={searchParams} />;
}
