import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base/base.page.js';

/**
 * Payment/Overview Page Object for Swag Labs checkout step two.
 * This is the order overview/confirmation page before final purchase.
 * Structure: Selectors → Locators → Constructor → Actions → Data Retrieval
 */
export class PaymentPage extends BasePage {
  // ============================================================
  // SECTION 1: Selectors
  // ============================================================

  private static readonly SELECTORS = {
    // Header
    pageTitle: '.title',

    // Cart items (same structure as cart page)
    cartList: '.cart_list',
    cartItem: '.cart_item',
    itemName: '.inventory_item_name',
    itemDescription: '.inventory_item_desc',
    itemPrice: '.inventory_item_price',
    itemQuantity: '.cart_quantity',

    // Summary info
    summaryInfo: '.summary_info',
    paymentInfoLabel: '[data-test="payment-info-label"]',
    paymentInfoValue: '[data-test="payment-info-value"]',
    shippingInfoLabel: '[data-test="shipping-info-label"]',
    shippingInfoValue: '[data-test="shipping-info-value"]',
    subtotalLabel: '.summary_subtotal_label',
    taxLabel: '.summary_tax_label',
    totalLabel: '.summary_total_label',

    // Actions
    cancelButton: '[data-test="cancel"]',
    finishButton: '[data-test="finish"]',
  } as const;

  // ============================================================
  // SECTION 2: Locators
  // ============================================================

  // Header
  readonly pageTitle: Locator;

  // Cart items
  readonly cartList: Locator;
  readonly cartItems: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;

  // Summary info
  readonly summaryInfo: Locator;
  readonly paymentInfoValue: Locator;
  readonly shippingInfoValue: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;

  // Actions
  readonly cancelButton: Locator;
  readonly finishButton: Locator;

  // ============================================================
  // SECTION 3: Constructor
  // ============================================================

  constructor(page: Page) {
    super(page);

    // Header
    this.pageTitle = page.locator(PaymentPage.SELECTORS.pageTitle);

    // Cart items
    this.cartList = page.locator(PaymentPage.SELECTORS.cartList);
    this.cartItems = page.locator(PaymentPage.SELECTORS.cartItem);
    this.itemNames = page.locator(PaymentPage.SELECTORS.itemName);
    this.itemPrices = page.locator(PaymentPage.SELECTORS.itemPrice);

    // Summary info
    this.summaryInfo = page.locator(PaymentPage.SELECTORS.summaryInfo);
    this.paymentInfoValue = page.locator(PaymentPage.SELECTORS.paymentInfoValue);
    this.shippingInfoValue = page.locator(PaymentPage.SELECTORS.shippingInfoValue);
    this.subtotalLabel = page.locator(PaymentPage.SELECTORS.subtotalLabel);
    this.taxLabel = page.locator(PaymentPage.SELECTORS.taxLabel);
    this.totalLabel = page.locator(PaymentPage.SELECTORS.totalLabel);

    // Actions
    this.cancelButton = page.locator(PaymentPage.SELECTORS.cancelButton);
    this.finishButton = page.locator(PaymentPage.SELECTORS.finishButton);
  }

  // ============================================================
  // SECTION 4: Actions
  // ============================================================

  /**
   * Navigate to the payment/overview page (checkout step two)
   */
  async goto(): Promise<void> {
    await this.navigate('/checkout-step-two.html');
  }

  /**
   * Click Finish to complete the order
   */
  async clickFinish(): Promise<void> {
    await this.clickElement(this.finishButton);
  }

  /**
   * Click Cancel to go back
   */
  async clickCancel(): Promise<void> {
    await this.clickElement(this.cancelButton);
  }

  /**
   * Complete the payment step (click finish)
   */
  async completePaymentStep(): Promise<void> {
    await this.clickFinish();
  }

  // ============================================================
  // SECTION 5: Data Retrieval
  // ============================================================

  /**
   * Get the number of items in the order
   */
  async getItemCount(): Promise<number> {
    return await this.getElementCount(this.cartItems);
  }

  /**
   * Get all product names in the order
   */
  async getAllProductNames(): Promise<string[]> {
    return await this.getAllTexts(this.itemNames);
  }

  /**
   * Get all product prices in the order
   */
  async getAllProductPrices(): Promise<string[]> {
    return await this.getAllTexts(this.itemPrices);
  }

  /**
   * Get the payment information text
   */
  async getPaymentInfo(): Promise<string> {
    return await this.getText(this.paymentInfoValue);
  }

  /**
   * Get the shipping information text
   */
  async getShippingInfo(): Promise<string> {
    return await this.getText(this.shippingInfoValue);
  }

  /**
   * Get the subtotal text (e.g., "Item total: $29.99")
   */
  async getSubtotalText(): Promise<string> {
    return await this.getText(this.subtotalLabel);
  }

  /**
   * Get the subtotal amount as a number
   */
  async getSubtotalAmount(): Promise<number> {
    const text = await this.getSubtotalText();
    const match = text.match(/\$?([\d.]+)/);
    return match ? parseFloat(match[1]) : 0;
  }

  /**
   * Get the tax text (e.g., "Tax: $2.40")
   */
  async getTaxText(): Promise<string> {
    return await this.getText(this.taxLabel);
  }

  /**
   * Get the tax amount as a number
   */
  async getTaxAmount(): Promise<number> {
    const text = await this.getTaxText();
    const match = text.match(/\$?([\d.]+)/);
    return match ? parseFloat(match[1]) : 0;
  }

  /**
   * Get the total text (e.g., "Total: $32.39")
   */
  async getTotalText(): Promise<string> {
    return await this.getText(this.totalLabel);
  }

  /**
   * Get the total amount as a number
   */
  async getTotalAmount(): Promise<number> {
    const text = await this.getTotalText();
    const match = text.match(/\$?([\d.]+)/);
    return match ? parseFloat(match[1]) : 0;
  }

  /**
   * Check if we are on the payment/overview page
   */
  isOnPaymentPage(): boolean {
    return this.getCurrentUrl().includes('checkout-step-two.html');
  }

  /**
   * Get the page title text
   */
  async getPageTitleText(): Promise<string> {
    return await this.getText(this.pageTitle);
  }

  /**
   * Check if a specific product is in the order
   */
  async isProductInOrder(productName: string): Promise<boolean> {
    const cartItem = this.page.locator(PaymentPage.SELECTORS.cartItem, {
      has: this.page.locator(PaymentPage.SELECTORS.itemName, { hasText: productName }),
    });
    return await cartItem.isVisible();
  }
}
