const DEFAULT_STOREFRONT_API_VERSION = '2025-10';

type ShopifyConfig = {
  storeDomain: string;
  storefrontAccessToken: string;
  apiVersion: string;
  endpoint: string;
};

function getRequiredEnv(
  name: 'SHOPIFY_STORE_DOMAIN' | 'SHOPIFY_STOREFRONT_ACCESS_TOKEN',
) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is required.`);
  }

  return value;
}

function normalizeStoreDomain(storeDomain: string) {
  return storeDomain.replace(/^https?:\/\//, '').replace(/\/+$/, '');
}

export function getShopifyConfig(): ShopifyConfig {
  const storeDomain = normalizeStoreDomain(
    getRequiredEnv('SHOPIFY_STORE_DOMAIN'),
  );
  const storefrontAccessToken = getRequiredEnv(
    'SHOPIFY_STOREFRONT_ACCESS_TOKEN',
  );
  const apiVersion =
    process.env.SHOPIFY_STOREFRONT_API_VERSION ??
    DEFAULT_STOREFRONT_API_VERSION;

  return {
    storeDomain,
    storefrontAccessToken,
    apiVersion,
    endpoint: `https://${storeDomain}/api/${apiVersion}/graphql.json`,
  };
}
