import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getProductByHandle,
  getProducts,
} from '@/lib/shopify/products';
import { ProductDetail } from '@/components/product/ProductDetail';
import Link from 'next/link';

interface ProductPageProps {
  params: Promise<{ handle: string }>;
}

/**
 * 商品詳細ページ向けメタデータを動的に生成
 */
export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { handle } = await params;
  const product = await getProductByHandle(handle);

  if (!product) {
    return {
      title: 'Product Not Found',
    };
  }

  const description = product.description?.trim() ?? '';

  return {
    title: product.title,
    description: description.substring(0, 160),
    openGraph: {
      title: product.title,
      description,
      images: product.images[0]
        ? [
            {
              url: product.images[0].src,
              alt: product.images[0].alt || 'Product image',
            },
          ]
        : [],
    },
  };
}

/**
 * 静的生成用：全商品のハンドルを事前に生成
 * （ビルド時に Shopify API に接続できない場合はスキップ）
 */
export async function generateStaticParams() {
  // ビルド時に API 認証情報がない場合はスキップ
  if (!process.env.SHOPIFY_STORE_DOMAIN || !process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN) {
    console.log('Shopify credentials not available, skipping static params generation');
    return [];
  }

  try {
    const { products } = await getProducts(100);
    return products.map((product) => ({
      handle: product.handle,
    }));
  } catch (error) {
    console.error('Failed to generate static params:', error);
    return [];
  }
}

/**
 * 商品詳細ページ
 * - 商品のハンドルを基に詳細情報を取得
 * - 存在しない場合は 404 を返す
 * - 画像ギャラリー・バリエーション選択・説明を表示
 */
export default async function ProductPage({ params }: ProductPageProps) {
  const { handle } = await params;

  let product;
  try {
    product = await getProductByHandle(handle);
  } catch (error) {
    console.error('Failed to fetch product:', error);
  }

  // 商品が見つからない場合は 404 ページに遷移
  if (!product) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-white py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* 戻るリンク */}
        <div className="mb-8">
          <Link
            href="/products"
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            ← Back to Products
          </Link>
        </div>

        {/* 商品詳細コンテンツ */}
        <div className="grid gap-12 lg:grid-cols-2">
          {/* 左側：詳細コンポーネント */}
          <div>
            <ProductDetail product={product} />
          </div>

          {/* 右側：追加情報（今後拡張用） */}
          <div className="space-y-8">
            {/* 商品情報サイドバー */}
            <div className="rounded-lg border border-gray-200 p-6">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">
                Product Information
              </h2>
              <dl className="space-y-4">
                <div>
                  <dt className="text-sm font-medium text-gray-600">
                    SKU
                  </dt>
                  <dd className="text-sm text-gray-900">
                    {product.id}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">
                    Availability
                  </dt>
                  <dd className="text-sm text-gray-900">
                    {product.availableForSale
                      ? 'In Stock'
                      : 'Out of Stock'}
                  </dd>
                </div>
                {product.totalInventory !== undefined && (
                  <div>
                    <dt className="text-sm font-medium text-gray-600">
                      Total Inventory
                    </dt>
                    <dd className="text-sm text-gray-900">
                      {product.totalInventory} units
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {/* 配送情報（将来実装用） */}
            <div className="rounded-lg border border-gray-200 p-6">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">
                Shipping Info
              </h2>
              <p className="text-sm text-gray-600">
                Coming soon: Shipping details and estimated delivery time.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
