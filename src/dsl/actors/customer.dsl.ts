import { Page } from '@playwright/test';
import { BaseDSL } from '../base.dsl.js';
import { ShoppingActions, ProductInfo, CartContents } from '../../actions/shopping.actions.js';
import { CheckoutActions, OrderSummary } from '../../actions/checkout.actions.js';
import { ShippingAddress, OrderConfirmation, DefaultShippingAddress } from '../../types/test-data.types.js';
import { SortOption } from '../../types/product.types.js';

/**
 * CustomerDSL - Business-language interface for customer operations.
 * 
 * This class provides intuitive, test-friendly keywords that describe
 * customer actions in business terms, hiding technical implementation details.
 * 
 * Design Principles:
 * - Single Responsibility: Customer shopping workflows only
 * - Interface Segregation: Only exposes customer-relevant operations
 * - Dependency Inversion: Depends on Actions abstractions
 * 
 * Usage Example:
 * ```typescript
 * await customer.login({ username: 'user', password: 'pass' });
 * await customer.addProductToCart('Sauce Labs Backpack');
 * await customer.purchaseProduct();
 * ```
 */
export class CustomerDSL extends BaseDSL {
  private readonly shoppingActions: ShoppingActions;
  private readonly checkoutActions: CheckoutActions;

  constructor(page: Page) {
    super(page);
    this.shoppingActions = new ShoppingActions(page);
    this.checkoutActions = new CheckoutActions(page);
  }

  // ============================================================
  // Product Browsing (Business Language)
  // ============================================================

  /**
   * Search for a product by name
   * @param productName - Name or partial name of the product
   * @returns True if product is found
   * 
   * @example
   * const found = await customer.searchForProduct('Backpack');
   */
  async searchForProduct(productName: string): Promise<boolean> {
    return this.shoppingActions.searchForProduct(productName);
  }

  /**
   * View all available products
   * @returns List of all products with name and price
   * 
   * @example
   * const products = await customer.viewAllProducts();
   */
  async viewAllProducts(): Promise<ProductInfo[]> {
    return this.shoppingActions.getAllProducts();
  }

  /**
   * Get details of a specific product
   * @param productName - Name of the product
   * @returns Product details or null if not found
   * 
   * @example
   * const product = await customer.getProductDetails('Sauce Labs Backpack');
   */
  async getProductDetails(productName: string): Promise<ProductInfo | null> {
    return this.shoppingActions.getProductDetails(productName);
  }

  /**
   * Sort products by a given criteria
   * @param sortBy - How to sort: 'az' | 'za' | 'lohi' | 'hilo'
   * @returns Sorted list of product names
   * 
   * @example
   * await customer.sortProductsBy('lohi'); // Price low to high
   */
  async sortProductsBy(sortBy: SortOption): Promise<string[]> {
    return this.shoppingActions.sortProducts(sortBy);
  }

  // ============================================================
  // Cart Operations (Business Language)
  // ============================================================

  /**
   * Add a product to the shopping cart
   * @param productName - Name of the product to add
   * @throws Error if product not found or already in cart
   * 
   * @example
   * await customer.addProductToCart('Sauce Labs Backpack');
   */
  async addProductToCart(productName: string): Promise<void> {
    const result = await this.shoppingActions.addToCart(productName);
    
    if (!result.success) {
      throw new Error(`Failed to add "${productName}" to cart: ${result.error}`);
    }
  }

  /**
   * Add multiple products to the shopping cart
   * @param productNames - Names of products to add
   * @returns Summary of what was added/failed
   * 
   * @example
   * await customer.addProductsToCart(['Sauce Labs Backpack', 'Sauce Labs Bike Light']);
   */
  async addProductsToCart(productNames: string[]): Promise<AddToCartSummary> {
    const result = await this.shoppingActions.addMultipleToCart(productNames);
    
    return {
      added: result.data?.added || [],
      failed: result.data?.failed || [],
      cartItemCount: result.data?.cartCount || 0,
    };
  }

  /**
   * Remove a product from the shopping cart
   * @param productName - Name of the product to remove
   * @throws Error if product not in cart
   * 
   * @example
   * await customer.removeProductFromCart('Sauce Labs Backpack');
   */
  async removeProductFromCart(productName: string): Promise<void> {
    const result = await this.shoppingActions.removeFromCart(productName);
    
    if (!result.success) {
      throw new Error(`Failed to remove "${productName}" from cart: ${result.error}`);
    }
  }

  /**
   * View the current cart contents
   * @returns Cart contents with items and totals
   * 
   * @example
   * const cart = await customer.viewCart();
   * console.log(`Items in cart: ${cart.itemCount}`);
   */
  async viewCart(): Promise<CartContents> {
    return this.shoppingActions.getCartContents();
  }

  /**
   * Get the number of items in the cart
   * @returns Number of items in cart
   * 
   * @example
   * const count = await customer.getCartItemCount();
   */
  async getCartItemCount(): Promise<number> {
    return this.shoppingActions.getCartCount();
  }

  /**
   * Clear all items from the cart
   * @returns Number of items removed
   * 
   * @example
   * await customer.clearCart();
   */
  async clearCart(): Promise<number> {
    const result = await this.shoppingActions.clearCart();
    return result.data || 0;
  }

  /**
   * Check if a specific product is in the cart
   * @param productName - Name of the product
   * @returns True if product is in cart
   * 
   * @example
   * const inCart = await customer.hasProductInCart('Sauce Labs Backpack');
   */
  async hasProductInCart(productName: string): Promise<boolean> {
    return this.shoppingActions.isProductInCart(productName);
  }

  // ============================================================
  // Checkout Operations (Business Language)
  // ============================================================

  /**
   * Proceed to checkout from the cart
   * @throws Error if cart is empty or navigation fails
   * 
   * @example
   * await customer.proceedToCheckout();
   */
  async proceedToCheckout(): Promise<void> {
    const result = await this.shoppingActions.proceedToCheckout();
    
    if (!result.success) {
      throw new Error(`Failed to proceed to checkout: ${result.error}`);
    }
  }

  /**
   * Complete the checkout process with shipping information
   * @param shippingAddress - Shipping details (optional, uses defaults if not provided)
   * @returns Order confirmation details
   * @throws Error if checkout fails
   * 
   * @example
   * const confirmation = await customer.checkout({
   *   firstName: 'John',
   *   lastName: 'Doe',
   *   postalCode: '12345'
   * });
   */
  async checkout(shippingAddress?: ShippingAddress): Promise<OrderConfirmation> {
    const address = shippingAddress || DefaultShippingAddress;
    
    const result = await this.checkoutActions.completeCheckout({
      shipping: address,
    });
    
    if (!result.success || !result.data) {
      throw new Error(`Checkout failed: ${result.error || 'Unknown error'}`);
    }
    
    return result.data.confirmation;
  }

  /**
   * Get the order summary during checkout
   * @returns Order summary with items, subtotal, tax, and total
   * @throws Error if not on payment/overview page
   * 
   * @example
   * const summary = await customer.getOrderSummary();
   * console.log(`Total: $${summary.total}`);
   */
  async getOrderSummary(): Promise<OrderSummary> {
    return this.checkoutActions.getOrderSummary();
  }

  // ============================================================
  // Complete Purchase Workflows (High-Level Business Operations)
  // ============================================================

  /**
   * Complete an entire purchase flow for a single product.
   * This is a high-level convenience method that:
   * 1. Adds product to cart
   * 2. Proceeds to checkout
   * 3. Completes checkout with shipping info
   * 
   * @param productName - Name of the product to purchase
   * @param shippingAddress - Shipping details (optional, uses defaults)
   * @returns Purchase result with order confirmation
   * @throws Error if any step fails
   * 
   * @example
   * const result = await customer.purchaseProduct('Sauce Labs Backpack');
   */
  async purchaseProduct(
    productName: string,
    shippingAddress?: ShippingAddress
  ): Promise<PurchaseResult> {
    // Step 1: Add to cart
    await this.addProductToCart(productName);
    
    // Step 2: Proceed to checkout
    await this.proceedToCheckout();
    
    // Step 3: Complete checkout
    const confirmation = await this.checkout(shippingAddress);
    
    // Step 4: Return to products page for continued shopping
    await this.checkoutActions.returnToProducts();
    
    return {
      productName,
      confirmation,
      success: confirmation.isComplete,
    };
  }

  /**
   * Complete an entire purchase flow for multiple products.
   * 
   * @param productNames - Names of products to purchase
   * @param shippingAddress - Shipping details (optional, uses defaults)
   * @returns Purchase result with order confirmation
   * @throws Error if any step fails
   * 
   * @example
   * const result = await customer.purchaseProducts(['Backpack', 'Bike Light']);
   */
  async purchaseProducts(
    productNames: string[],
    shippingAddress?: ShippingAddress
  ): Promise<PurchaseResult> {
    // Step 1: Add all products to cart
    const addResult = await this.addProductsToCart(productNames);
    
    if (addResult.failed.length > 0) {
      throw new Error(`Failed to add products: ${addResult.failed.join(', ')}`);
    }
    
    // Step 2: Proceed to checkout
    await this.proceedToCheckout();
    
    // Step 3: Complete checkout
    const confirmation = await this.checkout(shippingAddress);
    
    // Step 4: Return to products page for continued shopping
    await this.checkoutActions.returnToProducts();
    
    return {
      productName: productNames.join(', '),
      confirmation,
      success: confirmation.isComplete,
    };
  }

  // ============================================================
  // Verification Operations (Business Language)
  // ============================================================

  /**
   * Verify the customer can see products (is on product page)
   * @returns True if on product listing page
   */
  verifyCanSeeProducts(): boolean {
    return this.verifyIsLoggedIn();
  }

  /**
   * Verify purchase was successful
   * @param confirmation - Order confirmation to verify
   * @returns True if order completed successfully
   */
  verifyPurchaseSuccessful(confirmation: OrderConfirmation): boolean {
    return confirmation.isComplete === true;
  }
}

// ============================================================
// Types
// ============================================================

/**
 * Summary of adding products to cart
 */
export interface AddToCartSummary {
  added: string[];
  failed: string[];
  cartItemCount: number;
}

/**
 * Result of a complete purchase operation
 */
export interface PurchaseResult {
  productName: string;
  confirmation: OrderConfirmation;
  success: boolean;
}
