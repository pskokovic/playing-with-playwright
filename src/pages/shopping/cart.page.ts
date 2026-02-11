import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base/base.page.js';

/**
 * Cart Page Object for Swag Labs shopping cart.
 * Structure: Selectors → Locators → Constructor → Actions → Data Retrieval
 */
export class CartPage extends BasePage {
  // ============================================================
  // SECTION 1: Selectors
  // ============================================================

  private static readonly SELECTORS = {
    // Header
    cartTitle: '.title',
    cartBadge: '.shopping_cart_badge',

    // Cart items
    cartList: '.cart_list',
    cartItem: '.cart_item',
    itemName: '.inventory_item_name',
    itemDescription: '.inventory_item_desc',
    itemPrice: '.inventory_item_price',
    itemQuantity: '.cart_quantity',
    removeButton: '[data-test^="remove"]',

    // Actions
    continueShoppingButton: '[data-test="continue-shopping"]',
    checkoutButton: '[data-test="checkout"]',
  } as const;

  // ============================================================
  // SECTION 2: Locators
  // ============================================================

  // Header
  readonly cartTitle: Locator;
  readonly cartBadge: Locator;

  // Cart items
  readonly cartList: Locator;
  readonly cartItems: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly itemQuantities: Locator;
  readonly removeButtons: Locator;

  // Actions
  readonly continueShoppingButton: Locator;
  readonly checkoutButton: Locator;

  // ============================================================
  // SECTION 3: Constructor
  // ============================================================

  constructor(page: Page) {
    super(page);

    // Header
    this.cartTitle = page.locator(CartPage.SELECTORS.cartTitle);
    this.cartBadge = page.locator(CartPage.SELECTORS.cartBadge);

    // Cart items
    this.cartList = page.locator(CartPage.SELECTORS.cartList);
    this.cartItems = page.locator(CartPage.SELECTORS.cartItem);
    this.itemNames = page.locator(CartPage.SELECTORS.itemName);
    this.itemPrices = page.locator(CartPage.SELECTORS.itemPrice);
    this.itemQuantities = page.locator(CartPage.SELECTORS.itemQuantity);
    this.removeButtons = page.locator(CartPage.SELECTORS.removeButton);

    // Actions
    this.continueShoppingButton = page.locator(CartPage.SELECTORS.continueShoppingButton);
    this.checkoutButton = page.locator(CartPage.SELECTORS.checkoutButton);
  }

  // ============================================================
  // SECTION 4: Actions
  // ============================================================

  /**
   * Navigate to the cart page
   */
  async goto(): Promise<void> {
    await this.navigate('/cart.html');
  }

  /**
   * Remove a product from cart by its name
   */
  async removeProduct(productName: string): Promise<void> {
    const cartItem = this.page.locator(CartPage.SELECTORS.cartItem, {
      has: this.page.locator(CartPage.SELECTORS.itemName, { hasText: productName }),
    });
    await cartItem.locator(CartPage.SELECTORS.removeButton).click();
  }

  /**
   * Click Continue Shopping to return to inventory
   */
  async continueShopping(): Promise<void> {
    await this.clickElement(this.continueShoppingButton);
  }

  /**
   * Click Checkout to proceed to checkout
   */
  async proceedToCheckout(): Promise<void> {
    await this.clickElement(this.checkoutButton);
  }

  // ============================================================
  // SECTION 5: Data Retrieval
  // ============================================================

  /**
   * Get the number of items in the cart
   */
  async getCartItemCount(): Promise<number> {
    return await this.getElementCount(this.cartItems);
  }

  /**
   * Get all product names in the cart
   */
  async getAllProductNames(): Promise<string[]> {
    return await this.getAllTexts(this.itemNames);
  }

  /**
   * Get all product prices in the cart
   */
  async getAllProductPrices(): Promise<string[]> {
    return await this.getAllTexts(this.itemPrices);
  }

  /**
   * Get all quantities in the cart
   */
  async getAllQuantities(): Promise<string[]> {
    return await this.getAllTexts(this.itemQuantities);
  }

  /**
   * Check if a product is in the cart
   */
  async isProductInCart(productName: string): Promise<boolean> {
    const cartItem = this.page.locator(CartPage.SELECTORS.cartItem, {
      has: this.page.locator(CartPage.SELECTORS.itemName, { hasText: productName }),
    });
    return await cartItem.isVisible();
  }

  /**
   * Get the price of a specific product in the cart
   */
  async getProductPrice(productName: string): Promise<string> {
    const cartItem = this.page.locator(CartPage.SELECTORS.cartItem, {
      has: this.page.locator(CartPage.SELECTORS.itemName, { hasText: productName }),
    });
    return await cartItem.locator(CartPage.SELECTORS.itemPrice).textContent() || '';
  }

  /**
   * Get the quantity of a specific product in the cart
   */
  async getProductQuantity(productName: string): Promise<string> {
    const cartItem = this.page.locator(CartPage.SELECTORS.cartItem, {
      has: this.page.locator(CartPage.SELECTORS.itemName, { hasText: productName }),
    });
    return await cartItem.locator(CartPage.SELECTORS.itemQuantity).textContent() || '';
  }

  /**
   * Check if the cart is empty
   */
  async isCartEmpty(): Promise<boolean> {
    const count = await this.getCartItemCount();
    return count === 0;
  }

  /**
   * Get the cart badge count
   */
  async getCartBadgeCount(): Promise<number> {
    const isVisible = await this.isVisible(this.cartBadge);
    if (!isVisible) return 0;
    const text = await this.getText(this.cartBadge);
    return parseInt(text, 10) || 0;
  }

  /**
   * Check if we are on the cart page
   */
  isOnCartPage(): boolean {
    return this.getCurrentUrl().includes('cart.html');
  }

  /**
   * Get the page title text
   */
  async getPageTitleText(): Promise<string> {
    return await this.getText(this.cartTitle);
  }
}
