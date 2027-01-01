import { SHOP_CATEGORIES, SHOP_PRODUCTS, type ShopCategoryId, type ShopProduct } from '@/lib/shop-catalog';
import { isListed } from '@/lib/ops-desk';

export function livePublicShopProducts(): ShopProduct[] {
  return SHOP_PRODUCTS.filter((product) => isListed(product.slug, product.listed === true));
}

export function livePublicShopCategories() {
  const ids = new Set(livePublicShopProducts().map((product) => product.category));
  return SHOP_CATEGORIES.filter((category) => ids.has(category.id));
}

export function livePublicProductsInCategory(id: ShopCategoryId) {
  return livePublicShopProducts().filter((product) => product.category === id);
}

export function liveProductListed(slug: string) {
  const product = SHOP_PRODUCTS.find((row) => row.slug === slug);
  if (!product) return false;
  return isListed(product.slug, product.listed === true);
}
