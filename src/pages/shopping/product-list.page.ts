import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base/base.page.js';
import { SortOption } from '../../types/product.types.js';

/**
 * Product List Page Object for Swag Labs inventory.
 * Structure: Selectors → Locators → Constructor → Actions → Data Retrieval
 */
export class ProductListPage extends BasePage {
  // ============================================================
  // SECTION 1: Selectors
  // ============================================================

  private static readonly SELECTORS = {
    // Header
    appLogo: '.app_logo',
    menuButton: '#react-burger-menu-btn',
    cartLink: '.shopping_cart_link',
    cartBadge: '.shopping_cart_badge',

    // Sort
    sortDropdown: '[data-test="product-sort-container"]',

    // Products
    inventoryContainer: '#inventory_container',
    inventoryItem: '.inventory_item',
    itemName: '.inventory_item_name',
    itemDescription: '.inventory_item_desc',
    itemPrice: '.inventory_item_price',
    itemImage: '.inventory_item_img',
    addToCartButton: '[data-test^="add-to-cart"]',
    removeButton: '[data-test^="remove"]',

    // Menu
    menuWrap: '.bm-menu-wrap',
    logoutLink: '#logout_sidebar_link',
    allItemsLink: '#inventory_sidebar_link',
    aboutLink: '#about_sidebar_link',
    resetLink: '#reset_sidebar_link',
    closeMenuButton: '#react-burger-cross-btn',
  } as const;

  // ============================================================
  // SECTION 2: Locators
  // ============================================================

  // Header
  readonly appLogo: Locator;
  readonly menuButton: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;

  // Sort
  readonly sortDropdown: Locator;

  // Products
  readonly inventoryContainer: Locator;
  readonly inventoryItems: Locator;
  readonly itemNames: Locator;
  readonly itemDescriptions: Locator;
  readonly itemPrices: Locator;
  readonly addToCartButtons: Locator;
  readonly removeButtons: Locator;

  // Menu
  readonly menuWrap: Locator;
  readonly logoutLink: Locator;
  readonly closeMenuButton: Locator;

  // ============================================================
  // SECTION 3: Constructor
  // ============================================================

  constructor(page: Page) {
    super(page);

    // Header
    this.appLogo = page.locator(ProductListPage.SELECTORS.appLogo);
    this.menuButton = page.locator(ProductListPage.SELECTORS.menuButton);
    this.cartLink = page.locator(ProductListPage.SELECTORS.cartLink);
    this.cartBadge = page.locator(ProductListPage.SELECTORS.cartBadge);

    // Sort
    this.sortDropdown = page.locator(ProductListPage.SELECTORS.sortDropdown);

    // Products
    this.inventoryContainer = page.locator(ProductListPage.SELECTORS.inventoryContainer);
    this.inventoryItems = page.locator(ProductListPage.SELECTORS.inventoryItem);
    this.itemNames = page.locator(ProductListPage.SELECTORS.itemName);
    this.itemDescriptions = page.locator(ProductListPage.SELECTORS.itemDescription);
    this.itemPrices = page.locator(ProductListPage.SELECTORS.itemPrice);
    this.addToCartButtons = page.locator(ProductListPage.SELECTORS.addToCartButton);
    this.removeButtons = page.locator(ProductListPage.SELECTORS.removeButton);

    // Menu
    this.menuWrap = page.locator(ProductListPage.SELECTORS.menuWrap);
    this.logoutLink = page.locator(ProductListPage.SELECTORS.logoutLink);
    this.closeMenuButton = page.locator(ProductListPage.SELECTORS.closeMenuButton);
  }

  // ============================================================
  // SECTION 4: Actions
  // ============================================================

  /**
   * Navigate to the inventory/products page
   */
  async goto(): Promise<void> {
    await this.navigate('/inventory.html');
  }

  /**
   * Sort products by the given option
   */
  async sortBy(option: SortOption): Promise<void> {
    await this.selectOption(this.sortDropdown, option);
  }

  /**
   * Add a product to cart by its name
   */
  async addProductToCart(productName: string): Promise<void> {
    const productItem = this.page.locator(ProductListPage.SELECTORS.inventoryItem, {
      has: this.page.locator(ProductListPage.SELECTORS.itemName, { hasText: productName }),
    });
    await productItem.locator(ProductListPage.SELECTORS.addToCartButton).click();
  }

  /**
   * Remove a product from cart by its name
   */
  async removeProductFromCart(productName: string): Promise<void> {
    const productItem = this.page.locator(ProductListPage.SELECTORS.inventoryItem, {
      has: this.page.locator(ProductListPage.SELECTORS.itemName, { hasText: productName }),
    });
    await productItem.locator(ProductListPage.SELECTORS.removeButton).click();
  }

  /**
   * Click on a product name to view details
   */
  async clickProduct(productName: string): Promise<void> {
    await this.page.locator(ProductListPage.SELECTORS.itemName, { hasText: productName }).click();
  }

  /**
   * Open the hamburger menu
   */
  async openMenu(): Promise<void> {
    await this.clickElement(this.menuButton);
    await this.menuWrap.waitFor({ state: 'visible' });
  }

  /**
   * Close the hamburger menu
   */
  async closeMenu(): Promise<void> {
    await this.clickElement(this.closeMenuButton);
    await this.menuWrap.waitFor({ state: 'hidden' });
  }

  /**
   * Logout via the menu
   */
  async clickLogout(): Promise<void> {
    await this.openMenu();
    await this.clickElement(this.logoutLink);
  }

  /**
   * Click the cart icon to go to cart
   */
  async goToCart(): Promise<void> {
    await this.clickElement(this.cartLink);
  }

  // ============================================================
  // SECTION 5: Data Retrieval
  // ============================================================

  /**
   * Get the number of products displayed
   */
  async getProductCount(): Promise<number> {
    return await this.getElementCount(this.inventoryItems);
  }

  /**
   * Get all product names
   */
  async getAllProductNames(): Promise<string[]> {
    return await this.getAllTexts(this.itemNames);
  }

  /**
   * Get all product prices as strings
   */
  async getAllProductPrices(): Promise<string[]> {
    return await this.getAllTexts(this.itemPrices);
  }

  /**
   * Get the cart badge count (number of items in cart)
   */
  async getCartBadgeCount(): Promise<number> {
    const isVisible = await this.isVisible(this.cartBadge);
    if (!isVisible) return 0;
    const text = await this.getText(this.cartBadge);
    return parseInt(text, 10) || 0;
  }

  /**
   * Check if cart badge is visible
   */
  async isCartBadgeVisible(): Promise<boolean> {
    return await this.isVisible(this.cartBadge);
  }

  /**
   * Get the price of a specific product by name
   */
  async getProductPrice(productName: string): Promise<string> {
    const productItem = this.page.locator(ProductListPage.SELECTORS.inventoryItem, {
      has: this.page.locator(ProductListPage.SELECTORS.itemName, { hasText: productName }),
    });
    return await productItem.locator(ProductListPage.SELECTORS.itemPrice).textContent() || '';
  }

  /**
   * Check if a product has "Remove" button (is in cart)
   */
  async isProductInCart(productName: string): Promise<boolean> {
    const productItem = this.page.locator(ProductListPage.SELECTORS.inventoryItem, {
      has: this.page.locator(ProductListPage.SELECTORS.itemName, { hasText: productName }),
    });
    return await productItem.locator(ProductListPage.SELECTORS.removeButton).isVisible();
  }

  /**
   * Check if we are on the inventory page
   */
  isOnInventoryPage(): boolean {
    return this.getCurrentUrl().includes('inventory.html');
  }

  /**
   * Get the currently selected sort option
   */
  async getCurrentSortOption(): Promise<string> {
    return await this.sortDropdown.inputValue();
  }
}
