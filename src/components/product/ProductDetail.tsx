'use client';

import { useState } from 'react';
import type { UIProduct } from '@/lib/shopify/products';
import { ProductGallery } from '@/components/product/ProductGallery';
import { VariantSelector } from '@/components/product/VariantSelector';

interface ProductDetailProps {
  product: UIProduct;
}

/**
 * 商品詳細ページのメインコンテンツ
 * - ギャラリー（複数画像）
 * - 商品名・説明
 * - 価格表示
 * - バリエーション選択
 * - 在庫状態表示
 */
export function ProductDetail({ product }: ProductDetailProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    product.variants[0]?.id ?? null,
  );

  const selectedVariant = product.variants.find(
    (v) => v.id === selectedVariantId,
  );

  const minPrice = product.priceRange.minVariantPrice.amount;
  const maxPrice = product.priceRange.maxVariantPrice.amount;
  const priceDisplay =
    minPrice === maxPrice
      ? `¥${minPrice}`
      : `¥${minPrice} - ¥${maxPrice}`;

  return (
    <div className="space-y-8">
      {/* ギャラリー */}
      <ProductGallery images={product.images} />

      {/* 商品情報 */}
      <div className="space-y-6">
        {/* タイトル */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {product.title}
          </h1>
        </div>

        {/* 価格 */}
        <div>
          <p className="text-2xl font-semibold text-gray-900">
            {priceDisplay}
          </p>
          <p className="mt-1 text-sm text-gray-500">
            {product.priceRange.minVariantPrice.currencyCode}
          </p>
        </div>

        {/* 説明 */}
        <div>
          <p className="whitespace-pre-wrap text-gray-700">
            {product.description}
          </p>
        </div>

        {/* 在庫状態 */}
        <div>
          {product.availableForSale ? (
            <p className="inline-block rounded-full bg-green-100 px-4 py-2 text-sm font-medium text-green-800">
              In Stock
            </p>
          ) : (
            <p className="inline-block rounded-full bg-red-100 px-4 py-2 text-sm font-medium text-red-800">
              Out of Stock
            </p>
          )}
        </div>

        {/* バリエーション選択 */}
        {product.variants.length > 1 && (
          <div className="border-t pt-6">
            <VariantSelector
              variants={product.variants}
              selectedVariantId={selectedVariantId}
              onSelectVariant={setSelectedVariantId}
            />
          </div>
        )}

        {/* 選択中のバリエーション情報 */}
        {selectedVariant && (
          <div className="border-t pt-6">
            <p className="mb-3 text-sm font-semibold text-gray-900">
              Selected: {selectedVariant.title}
            </p>
            <p className="text-sm text-gray-600">
              {selectedVariant.availableForSale
                ? 'Available'
                : 'Out of Stock'}
            </p>
          </div>
        )}

        {/* カートに追加ボタン（Issue #6で実装予定） */}
        <div className="border-t pt-6">
          <button
            disabled={!product.availableForSale}
            className="w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white disabled:bg-gray-400 disabled:cursor-not-allowed hover:bg-blue-700"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
