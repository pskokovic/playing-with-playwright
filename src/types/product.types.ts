/**
 * Product and cart types
 */

/**
 * Product information from the catalog
 */
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl?: string;
}

/**
 * Item in the shopping cart
 */
export interface CartItem {
  product: Product;
  quantity: number;
}

/**
 * Options for adding a product to cart
 */
export interface AddToCartOptions {
  productName: string;
  quantity?: number;
}

/**
 * Cart summary information
 */
export interface CartSummary {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  tax: number;
  total: number;
}

/**
 * Product sort options available in Swag Labs
 */
export type SortOption =
  | 'az'      // Name (A to Z)
  | 'za'      // Name (Z to A)
  | 'lohi'    // Price (low to high)
  | 'hilo';   // Price (high to low)

/**
 * Sort option display values
 */
export const SortOptionValues: Record<SortOption, string> = {
  az: 'az',
  za: 'za',
  lohi: 'lohi',
  hilo: 'hilo',
};
