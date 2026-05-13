import Link from 'next/link';
import Image from 'next/image';
import type { UIProduct } from '@/lib/shopify/products';

interface ProductCardProps {
  product: UIProduct;
}

/**
 * 商品一覧のカード表示
 * - 商品画像（サムネイル）
 * - 商品名
 * - 価格
 * - 詳細ページへのリンク
 */
export function ProductCard({ product }: ProductCardProps) {
  const thumbnailImage = product.images[0];
  const minPrice = product.priceRange.minVariantPrice.amount;
  const maxPrice = product.priceRange.maxVariantPrice.amount;

  const priceDisplay =
    minPrice === maxPrice ? minPrice : `${minPrice} - ${maxPrice}`;

  const stockStatus = product.availableForSale
    ? 'In Stock'
    : 'Out of Stock';

  return (
    <Link href={`/products/${product.handle}`}>
      <div className="group cursor-pointer overflow-hidden rounded-lg border border-gray-200 transition-shadow hover:shadow-lg">
        {/* 商品画像 */}
        {thumbnailImage && (
          <div className="relative aspect-square overflow-hidden bg-gray-100">
            <Image
              src={thumbnailImage.src}
              alt={thumbnailImage.alt || product.title}
              width={400}
              height={400}
              className="h-full w-full object-cover transition-transform group-hover:scale-105"
              unoptimized
            />
            {!product.availableForSale && (
              <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-40">
                <span className="text-lg font-semibold text-white">
                  Out of Stock
                </span>
              </div>
            )}
          </div>
        )}

        {/* テキスト情報 */}
        <div className="p-4">
          <h3 className="mb-2 line-clamp-2 text-sm font-semibold text-gray-900 group-hover:text-blue-600">
            {product.title}
          </h3>

          <p className="mb-3 text-sm text-gray-600">
            {priceDisplay} {product.priceRange.minVariantPrice.currencyCode}
          </p>

          <p className="text-xs font-medium text-gray-500">
            {stockStatus}
          </p>
        </div>
      </div>
    </Link>
  );
}
