import { Page } from '@playwright/test';
import { BaseDSL } from '../base.dsl.js';
import { ShoppingActions, ProductInfo } from '../../actions/shopping.actions.js';

/**
 * AdminDSL - Business-language interface for admin operations.
 * 
 * Note: Swag Labs demo doesn't have admin-specific features, but this DSL
 * is designed to be extensible for real-world applications with admin panels.
 * 
 * Current capabilities:
 * - Login/logout as admin-type users
 * - View product catalog (for verification)
 * - Reset application state
 * 
 * Design Principles:
 * - Single Responsibility: Admin-specific workflows only
 * - Open/Closed: Ready for extension with admin features
 * - Liskov Substitution: Inherits BaseDSL authentication properly
 * 
 * Usage Example:
 * ```typescript
 * await admin.login({ username: 'admin', password: 'pass' });
 * await admin.verifyProductCatalog();
 * await admin.logout();
 * ```
 */
export class AdminDSL extends BaseDSL {
  private readonly shoppingActions: ShoppingActions;

  constructor(page: Page) {
    super(page);
    this.shoppingActions = new ShoppingActions(page);
  }

  // ============================================================
  // Admin-Specific Authentication
  // ============================================================

  /**
   * Login as a visual user (for visual testing/admin verification)
   * @throws Error if login fails
   */
  async loginAsVisualUser(): Promise<void> {
    await this.loginAs('visual_user');
  }

  /**
   * Login as error user (for error scenario testing)
   * @throws Error if login fails
   */
  async loginAsErrorUser(): Promise<void> {
    await this.loginAs('error_user');
  }

  // ============================================================
  // Catalog Verification (Admin Perspective)
  // ============================================================

  /**
   * Verify the product catalog by viewing all products
   * @returns List of all products in the catalog
   * 
   * @example
   * const products = await admin.verifyProductCatalog();
   * expect(products.length).toBe(6);
   */
  async verifyProductCatalog(): Promise<ProductInfo[]> {
    return this.shoppingActions.getAllProducts();
  }

  /**
   * Get the count of products in the catalog
   * @returns Number of products available
   * 
   * @example
   * const count = await admin.getProductCount();
   */
  async getProductCount(): Promise<number> {
    const products = await this.shoppingActions.getAllProducts();
    return products.length;
  }

  /**
   * Verify a specific product exists in the catalog
   * @param productName - Name of the product to verify
   * @returns True if product exists
   * 
   * @example
   * const exists = await admin.verifyProductExists('Sauce Labs Backpack');
   */
  async verifyProductExists(productName: string): Promise<boolean> {
    return this.shoppingActions.searchForProduct(productName);
  }

  /**
   * Get details of a product for verification
   * @param productName - Name of the product
   * @returns Product details or null if not found
   * 
   * @example
   * const product = await admin.getProductForVerification('Sauce Labs Backpack');
   */
  async getProductForVerification(productName: string): Promise<ProductInfo | null> {
    return this.shoppingActions.getProductDetails(productName);
  }

  // ============================================================
  // Application State Management
  // ============================================================

  /**
   * Reset the application state (clear cart, etc.)
   * Note: In Swag Labs, this would be done via the sidebar reset option.
   * This method clears any cart items as a form of reset.
   * 
   * @returns Number of items cleared from cart
   * 
   * @example
   * await admin.resetApplicationState();
   */
  async resetApplicationState(): Promise<number> {
    try {
      const result = await this.shoppingActions.clearCart();
      return result.data || 0;
    } catch {
      // Cart might already be empty or user not on correct page
      return 0;
    }
  }

  // ============================================================
  // Verification Operations (Admin Perspective)
  // ============================================================

  /**
   * Verify admin has access to the application
   * @returns True if logged in and can see products
   */
  verifyHasAccess(): boolean {
    return this.verifyIsLoggedIn();
  }

  /**
   * Verify the expected number of products in catalog
   * @param expectedCount - Expected number of products
   * @returns True if count matches
   * 
   * @example
   * const valid = await admin.verifyCatalogSize(6);
   */
  async verifyCatalogSize(expectedCount: number): Promise<boolean> {
    const actualCount = await this.getProductCount();
    return actualCount === expectedCount;
  }
}
