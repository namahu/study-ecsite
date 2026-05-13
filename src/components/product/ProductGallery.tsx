'use client';

import Image from 'next/image';
import type { UIImage } from '@/lib/shopify/products';
import { useState } from 'react';

interface ProductGalleryProps {
  images: UIImage[];
}

/**
 * 商品画像ギャラリー
 * - メイン画像表示
 * - サムネイル一覧
 * - 画像切り替え機能
 */
export function ProductGallery({ images }: ProductGalleryProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="aspect-square rounded-lg bg-gray-200 flex items-center justify-center">
        <p className="text-gray-500">No image available</p>
      </div>
    );
  }

  const mainImage = images[selectedImageIndex];

  return (
    <div className="space-y-4">
      {/* メイン画像 */}
      <div className="aspect-square overflow-hidden rounded-lg bg-gray-100">
        <Image
          src={mainImage.src}
          alt={mainImage.alt || 'Product image'}
          width={600}
          height={600}
          className="h-full w-full object-cover"
          priority
          unoptimized
        />
      </div>

      {/* サムネイル一覧 */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {images.map((image, index) => (
            <button
              key={index}
              onClick={() => setSelectedImageIndex(index)}
              className={`aspect-square h-20 flex-shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                selectedImageIndex === index
                  ? 'border-blue-600'
                  : 'border-gray-200 hover:border-gray-400'
              }`}
              aria-label={`View image ${index + 1}`}
            >
              <Image
                src={image.src}
                alt={image.alt || `Product image ${index + 1}`}
                width={80}
                height={80}
                className="h-full w-full object-cover"
                unoptimized
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
