import { Page } from '@playwright/test';
import { BaseActions, ActionResult } from './base.actions.js';
import { ProductListPage } from '../pages/shopping/product-list.page.js';
import { CartPage } from '../pages/shopping/cart.page.js';
import { SortOption } from '../types/product.types.js';

/**
 * Shopping Actions - coordinates product browsing and cart workflows.
 * Actions layer: orchestrates page objects without selectors.
 */
export class ShoppingActions extends BaseActions {
  private readonly productListPage: ProductListPage;
  private readonly cartPage: CartPage;

  constructor(page: Page) {
    super(page);
    this.productListPage = new ProductListPage(page);
    this.cartPage = new CartPage(page);
  }

  // ============================================================
  // Product Search & Browse
  // ============================================================

  /**
   * Navigate to the product list page
   */
  async goToProducts(): Promise<void> {
    await this.productListPage.goto();
    await this.waitForUrl(/inventory\.html/, 5000);
  }

  /**
   * Sort products by the given option
   * @param option - Sort option (az, za, lohi, hilo)
   * @returns Sorted product names
   */
  async sortProducts(option: SortOption): Promise<string[]> {
    this.log(`Sorting products by: ${option}`);
    await this.productListPage.sortBy(option);
    // Sort is synchronous in the DOM, no wait needed
    return this.productListPage.getAllProductNames();
  }

  /**
   * Get all available products
   * @returns List of products with basic info
   */
  async getAllProducts(): Promise<ProductInfo[]> {
    const names = await this.productListPage.getAllProductNames();
    const prices = await this.productListPage.getAllProductPrices();

    return names.map((name, index) => ({
      name,
      price: prices[index] || '',
    }));
  }

  /**
   * Search for a product by name (check if exists)
   * @param productName - Name of the product to find
   * @returns True if product exists
   */
  async searchForProduct(productName: string): Promise<boolean> {
    const products = await this.productListPage.getAllProductNames();
    return products.some((name) =>
      name.toLowerCase().includes(productName.toLowerCase())
    );
  }

  /**
   * Get product details by name
   * @param productName - Name of the product
   * @returns Product info or null if not found
   */
  async getProductDetails(productName: string): Promise<ProductInfo | null> {
    const exists = await this.searchForProduct(productName);
    if (!exists) return null;

    const price = await this.productListPage.getProductPrice(productName);
    const isInCart = await this.productListPage.isProductInCart(productName);

    return {
      name: productName,
      price,
      isInCart,
    };
  }

  // ============================================================
  // Add to Cart
  // ============================================================

  /**
   * Add a single product to cart
   * @param productName - Name of the product to add
   * @returns Action result with cart count
   */
  async addToCart(productName: string): Promise<ActionResult<AddToCartResult>> {
    this.log(`Adding to cart: ${productName}`);

    return this.executeWithResult(async () => {
      // Verify product exists
      const exists = await this.searchForProduct(productName);
      if (!exists) {
        throw new Error(`Product not found: ${productName}`);
      }

      // Check if already in cart
      const alreadyInCart = await this.productListPage.isProductInCart(productName);
      if (alreadyInCart) {
        throw new Error(`Product already in cart: ${productName}`);
      }

      // Add to cart
      await this.productListPage.addProductToCart(productName);

      // Get updated cart count
      const cartCount = await this.productListPage.getCartBadgeCount();

      return {
        productName,
        cartCount,
        success: true,
      };
    });
  }

  /**
   * Add multiple products to cart
   * @param productNames - Names of products to add
   * @returns Action result with summary
   */
  async addMultipleToCart(productNames: string[]): Promise<ActionResult<MultiAddResult>> {
    this.log(`Adding ${productNames.length} products to cart`);

    const added: string[] = [];
    const failed: string[] = [];

    for (const productName of productNames) {
      const result = await this.addToCart(productName);
      if (result.success) {
        added.push(productName);
      } else {
        failed.push(productName);
      }
    }

    const cartCount = await this.productListPage.getCartBadgeCount();

    return {
      success: failed.length === 0,
      data: {
        added,
        failed,
        cartCount,
      },
    };
  }

  /**
   * Remove a product from cart (from product list page)
   * @param productName - Name of the product to remove
   * @returns Action result
   */
  async removeFromCart(productName: string): Promise<ActionResult<void>> {
    this.log(`Removing from cart: ${productName}`);

    return this.executeWithResult(async () => {
      const isInCart = await this.productListPage.isProductInCart(productName);
      if (!isInCart) {
        throw new Error(`Product not in cart: ${productName}`);
      }

      await this.productListPage.removeProductFromCart(productName);
    });
  }

  // ============================================================
  // Cart Operations
  // ============================================================

  /**
   * Navigate to the cart page
   */
  async goToCart(): Promise<void> {
    await this.productListPage.goToCart();
    await this.waitForUrl(/cart\.html/, 5000);
  }

  /**
   * Get current cart contents
   * @returns Cart contents with items and counts
   */
  async getCartContents(): Promise<CartContents> {
    // Navigate to cart if not already there
    if (!this.cartPage.isOnCartPage()) {
      await this.goToCart();
    }

    const productNames = await this.cartPage.getAllProductNames();
    const productPrices = await this.cartPage.getAllProductPrices();
    const quantities = await this.cartPage.getAllQuantities();

    const items: CartItemInfo[] = productNames.map((name, index) => ({
      name,
      price: productPrices[index] || '',
      quantity: quantities[index] || '1',
    }));

    return {
      items,
      itemCount: items.length,
      isEmpty: items.length === 0,
    };
  }

  /**
   * Remove a product from cart (from cart page)
   * @param productName - Name of the product to remove
   * @returns Action result
   */
  async removeFromCartPage(productName: string): Promise<ActionResult<void>> {
    this.log(`Removing from cart page: ${productName}`);

    // Navigate to cart if not already there
    if (!this.cartPage.isOnCartPage()) {
      await this.goToCart();
    }

    return this.executeWithResult(async () => {
      const isInCart = await this.cartPage.isProductInCart(productName);
      if (!isInCart) {
        throw new Error(`Product not in cart: ${productName}`);
      }

      await this.cartPage.removeProduct(productName);
    });
  }

  /**
   * Clear all items from cart
   * @returns Action result with number of items removed
   */
  async clearCart(): Promise<ActionResult<number>> {
    this.log('Clearing cart');

    // Navigate to cart if not already there
    if (!this.cartPage.isOnCartPage()) {
      await this.goToCart();
    }

    return this.executeWithResult(async () => {
      const productNames = await this.cartPage.getAllProductNames();
      const count = productNames.length;

      for (const productName of productNames) {
        await this.cartPage.removeProduct(productName);
        await this.wait(200); // Brief pause between removals
      }

      return count;
    });
  }

  // ============================================================
  // Proceed to Checkout
  // ============================================================

  /**
   * Proceed to checkout from cart
   * @returns Action result indicating if navigation successful
   */
  async proceedToCheckout(): Promise<ActionResult<void>> {
    this.log('Proceeding to checkout');

    // Navigate to cart if not already there
    if (!this.cartPage.isOnCartPage()) {
      await this.goToCart();
    }

    return this.executeWithResult(async () => {
      // Verify cart is not empty
      const isEmpty = await this.cartPage.isCartEmpty();
      if (isEmpty) {
        throw new Error('Cannot checkout with empty cart');
      }

      await this.cartPage.proceedToCheckout();
      
      // Wait for navigation to checkout shipping page
      await this.waitForUrl(/checkout-step-one\.html/, 5000);
    });
  }

  /**
   * Continue shopping from cart
   * @returns Action result
   */
  async continueShopping(): Promise<ActionResult<void>> {
    this.log('Continuing shopping');

    // Navigate to cart if not already there
    if (!this.cartPage.isOnCartPage()) {
      await this.goToCart();
    }

    return this.executeWithResult(async () => {
      await this.cartPage.continueShopping();
      
      // Wait for navigation back to inventory
      await this.waitForUrl(/inventory\.html/, 5000);
    });
  }

  // ============================================================
  // State Checks
  // ============================================================

  /**
   * Get current cart badge count
   * @returns Number of items in cart
   */
  async getCartCount(): Promise<number> {
    return this.productListPage.getCartBadgeCount();
  }

  /**
   * Check if product is in cart
   * @param productName - Name of the product
   * @returns True if product is in cart
   */
  async isProductInCart(productName: string): Promise<boolean> {
    if (this.productListPage.isOnInventoryPage()) {
      return this.productListPage.isProductInCart(productName);
    }
    if (this.cartPage.isOnCartPage()) {
      return this.cartPage.isProductInCart(productName);
    }
    return false;
  }
}

// ============================================================
// Types
// ============================================================

/**
 * Basic product information
 */
export interface ProductInfo {
  name: string;
  price: string;
  isInCart?: boolean;
}

/**
 * Cart item information
 */
export interface CartItemInfo {
  name: string;
  price: string;
  quantity: string;
}

/**
 * Cart contents summary
 */
export interface CartContents {
  items: CartItemInfo[];
  itemCount: number;
  isEmpty: boolean;
}

/**
 * Result of adding a product to cart
 */
export interface AddToCartResult {
  productName: string;
  cartCount: number;
  success: boolean;
}

/**
 * Result of adding multiple products to cart
 */
export interface MultiAddResult {
  added: string[];
  failed: string[];
  cartCount: number;
}
