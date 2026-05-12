import { getShopifyConfig } from '@/lib/shopify/config';
import type {
  ShopifyGraphQLError,
  ShopifyRequestVariables,
  ShopifyResponse,
} from '@/lib/shopify/types';

type ShopifyFetchOptions<TVariables extends ShopifyRequestVariables> = {
  query: string;
  variables?: TVariables;
  cache?: RequestCache;
  tags?: string[];
  revalidate?: number;
};

type NextFetchOptions = {
  next?: {
    tags?: string[];
    revalidate?: number;
  };
};

function formatGraphQLErrors(errors: ShopifyGraphQLError[]) {
  return errors.map((error) => error.message).join(', ');
}

export async function shopifyFetch<
  TData,
  TVariables extends ShopifyRequestVariables = ShopifyRequestVariables,
>({
  query,
  variables,
  cache = 'force-cache',
  tags,
  revalidate,
}: ShopifyFetchOptions<TVariables>): Promise<TData> {
  const { endpoint, storefrontAccessToken } = getShopifyConfig();

  const requestInit: RequestInit & NextFetchOptions = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': storefrontAccessToken,
    },
    body: JSON.stringify({
      query,
      variables,
    }),
    cache,
  };

  if (tags || typeof revalidate === 'number') {
    requestInit.next = {
      tags,
      revalidate,
    };
  }

  const response = await fetch(endpoint, requestInit);

  if (!response.ok) {
    throw new Error(`Shopify request failed with status ${response.status}.`);
  }

  const body = (await response.json()) as ShopifyResponse<TData>;

  if (body.errors && body.errors.length > 0) {
    throw new Error(formatGraphQLErrors(body.errors));
  }

  if (!body.data) {
    throw new Error('Shopify response did not include data.');
  }

  return body.data;
}
