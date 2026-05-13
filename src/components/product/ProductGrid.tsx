import type { UIProduct } from '@/lib/shopify/products';
import { ProductCard } from '@/components/product/ProductCard';

interface ProductGridProps {
  products: UIProduct[];
}

/**
 * 商品一覧をグリッドレイアウトで表示
 * - レスポンシブグリッド（モバイル: 2列、タブレット: 3列、デスクトップ: 4列）
 * - 商品カードの配置と余白
 */
export function ProductGrid({ products }: ProductGridProps) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
      {products.map((product) => (
        <ProductCard key={product.handle} product={product} />
      ))}
    </div>
  );
}
