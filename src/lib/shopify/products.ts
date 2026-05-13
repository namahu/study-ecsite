import { shopifyFetch } from '@/lib/shopify/client';
import type { ShopifyRequestVariables } from '@/lib/shopify/types';

/**
 * Shopify API の画像レスポンス
 */
interface ShopifyImageEdge {
  node: {
    src: string;
    altText: string | null;
  };
}

/**
 * Shopify API のバリアント レスポンス
 */
interface ShopifyVariant {
  id: string;
  title: string;
  price: {
    amount: string;
    currencyCode: string;
  };
  availableForSale: boolean;
  selectedOptions: Array<{
    name: string;
    value: string;
  }>;
}

/**
 * Shopify API のバリアント エッジレスポンス
 */
interface ShopifyVariantEdge {
  node: ShopifyVariant;
}

/**
 * Shopify API の商品ノード
 */
interface ShopifyProductNode {
  id: string;
  handle: string;
  title: string;
  description: string;
  images: {
    edges: ShopifyImageEdge[];
  };
  priceRange: {
    minVariantPrice: {
      amount: string;
      currencyCode: string;
    };
    maxVariantPrice: {
      amount: string;
      currencyCode: string;
    };
  };
  variants: {
    edges: ShopifyVariantEdge[];
  };
  availableForSale: boolean;
  totalInventory: number;
}

/**
 * UI 用の商品データモデル（一覧・詳細での共通部分）
 */
export interface UIProduct {
  id: string;
  handle: string;
  title: string;
  description: string;
  images: UIImage[];
  priceRange: {
    minVariantPrice: {
      amount: string;
      currencyCode: string;
    };
    maxVariantPrice: {
      amount: string;
      currencyCode: string;
    };
  };
  variants: UIVariant[];
  availableForSale: boolean;
  totalInventory: number;
}

export interface UIImage {
  src: string;
  alt?: string | null;
}

export interface UIVariant {
  id: string;
  title: string;
  price: {
    amount: string;
    currencyCode: string;
  };
  availableForSale: boolean;
  selectedOptions: Array<{
    name: string;
    value: string;
  }>;
}

/**
 * 商品一覧レスポンス（ページネーション対応）
 */
export interface ProductListResponse {
  products: UIProduct[];
  pageInfo: {
    hasNextPage: boolean;
    hasPreviousPage: boolean;
    endCursor: string | null;
    startCursor: string | null;
  };
}

/**
 * Shopify GraphQL: 商品一覧クエリ
 */
const PRODUCTS_QUERY = `
  query GetProducts(
    $first: Int
    $after: String
    $before: String
    $last: Int
  ) {
    products(first: $first, after: $after, before: $before, last: $last) {
      pageInfo {
        hasNextPage
        hasPreviousPage
        endCursor
        startCursor
      }
      edges {
        node {
          id
          handle
          title
          description
          images(first: 1) {
            edges {
              node {
                src
                altText
              }
            }
          }
          priceRange {
            minVariantPrice {
              amount
              currencyCode
            }
            maxVariantPrice {
              amount
              currencyCode
            }
          }
          variants(first: 100) {
            edges {
              node {
                id
                title
                price {
                  amount
                  currencyCode
                }
                availableForSale
                selectedOptions {
                  name
                  value
                }
              }
            }
          }
          availableForSale
          totalInventory
        }
      }
    }
  }
`;

/**
 * Shopify GraphQL: 商品詳細クエリ
 */
const PRODUCT_BY_HANDLE_QUERY = `
  query GetProductByHandle($handle: String!) {
    productByHandle(handle: $handle) {
      id
      handle
      title
      description
      images(first: 10) {
        edges {
          node {
            src
            altText
          }
        }
      }
      priceRange {
        minVariantPrice {
          amount
          currencyCode
        }
        maxVariantPrice {
          amount
          currencyCode
        }
      }
      variants(first: 100) {
        edges {
          node {
            id
            title
            price {
              amount
              currencyCode
            }
            availableForSale
            selectedOptions {
              name
              value
            }
          }
        }
      }
      availableForSale
      totalInventory
    }
  }
`;

/**
 * Shopify API のレスポンスから UI モデルへ変換
 */
function normalizeProduct(node: ShopifyProductNode): UIProduct {
  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    description: node.description,
    images: node.images.edges.map((edge) => ({
      src: edge.node.src,
      alt: edge.node.altText,
    })),
    priceRange: node.priceRange,
    variants: node.variants.edges.map((edge) => ({
      id: edge.node.id,
      title: edge.node.title,
      price: edge.node.price,
      availableForSale: edge.node.availableForSale,
      selectedOptions: edge.node.selectedOptions,
    })),
    availableForSale: node.availableForSale,
    totalInventory: node.totalInventory,
  };
}


/**
 * 商品一覧を取得（カーソルベースページネーション対応）
 *
 * @param first 取得件数（デフォルト12件）
 * @param after 次ページカーソル
 * @param before 前ページカーソル
 */
export async function getProducts(
  first: number = 12,
  after?: string,
  before?: string,
): Promise<ProductListResponse> {
  const variables: ShopifyRequestVariables = {};

  // Relay ページネーション仕様:
  // - after + first: 前方ページネーション
  // - before + last: 後方ページネーション
  if (after) {
    variables.first = first;
    variables.after = after;
  } else if (before) {
    variables.last = first;
    variables.before = before;
  } else {
    // 初回: first でデータ取得
    variables.first = first;
  }

  type GetProductsResponse = {
    products: {
      pageInfo: {
        hasNextPage: boolean;
        hasPreviousPage: boolean;
        endCursor: string | null;
        startCursor: string | null;
      };
      edges: Array<{
        node: ShopifyProductNode;
      }>;
    };
  };

  const data = await shopifyFetch<GetProductsResponse>({
    query: PRODUCTS_QUERY,
    variables,
    tags: ['products'],
  });

  return {
    products: data.products.edges.map((edge) => normalizeProduct(edge.node)),
    pageInfo: data.products.pageInfo,
  };
}

/**
 * 商品詳細を取得（handle で指定）
 *
 * @param handle 商品の一意識別子
 * @returns 商品詳細、存在しない場合は null
 */
export async function getProductByHandle(
  handle: string,
): Promise<UIProduct | null> {
  try {
    type GetProductByHandleResponse = {
      productByHandle: ShopifyProductNode | null;
    };

    const data = await shopifyFetch<GetProductByHandleResponse>({
      query: PRODUCT_BY_HANDLE_QUERY,
      variables: { handle },
      tags: ['products', `product-${handle}`],
    });

    if (!data.productByHandle) {
      return null;
    }

    return normalizeProduct(data.productByHandle);
  } catch {
    // 商品が見つからない場合、API エラーが返るケースもあるため
    // null を返す
    return null;
  }
}

/**
 * ページネーション補助：次ページカーソルを取得
 */
export function getNextPageCursor(
  pageInfo: ProductListResponse['pageInfo'],
): string | null {
  return pageInfo.hasNextPage ? pageInfo.endCursor : null;
}

/**
 * ページネーション補助：前ページカーソルを取得
 */
export function getPreviousPageCursor(
  pageInfo: ProductListResponse['pageInfo'],
): string | null {
  return pageInfo.hasPreviousPage ? pageInfo.startCursor : null;
}
