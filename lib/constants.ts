// Shared business constants.

// Flat shipping fee; waived above the free-shipping threshold.
export const SHIPPING_COST = 8;
export const FREE_SHIPPING_THRESHOLD = 150;

export const LOW_STOCK_THRESHOLD = 10;

export const DEFAULT_PAGE_SIZE = 12;

export function computeShipping(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
}

// The effective unit price for a product (sale price when present).
export function effectivePrice(price: number, salePrice: number | null): number {
  return salePrice != null && salePrice < price ? salePrice : price;
}
