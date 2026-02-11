import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base/base.page.js';

/**
 * Confirmation Page Object for Swag Labs checkout complete.
 * Structure: Selectors → Locators → Constructor → Actions → Data Retrieval
 */
export class ConfirmationPage extends BasePage {
  // ============================================================
  // SECTION 1: Selectors
  // ============================================================

  private static readonly SELECTORS = {
    // Header
    pageTitle: '.title',

    // Confirmation content
    completeHeader: '.complete-header',
    completeText: '.complete-text',
    ponyExpressImage: '.pony_express',

    // Actions
    backHomeButton: '[data-test="back-to-products"]',
  } as const;

  // ============================================================
  // SECTION 2: Locators
  // ============================================================

  // Header
  readonly pageTitle: Locator;

  // Confirmation content
  readonly completeHeader: Locator;
  readonly completeText: Locator;
  readonly ponyExpressImage: Locator;

  // Actions
  readonly backHomeButton: Locator;

  // ============================================================
  // SECTION 3: Constructor
  // ============================================================

  constructor(page: Page) {
    super(page);

    // Header
    this.pageTitle = page.locator(ConfirmationPage.SELECTORS.pageTitle);

    // Confirmation content
    this.completeHeader = page.locator(ConfirmationPage.SELECTORS.completeHeader);
    this.completeText = page.locator(ConfirmationPage.SELECTORS.completeText);
    this.ponyExpressImage = page.locator(ConfirmationPage.SELECTORS.ponyExpressImage);

    // Actions
    this.backHomeButton = page.locator(ConfirmationPage.SELECTORS.backHomeButton);
  }

  // ============================================================
  // SECTION 4: Actions
  // ============================================================

  /**
   * Navigate to the confirmation page (checkout complete)
   */
  async goto(): Promise<void> {
    await this.navigate('/checkout-complete.html');
  }

  /**
   * Click Back Home to return to the inventory page
   */
  async clickBackHome(): Promise<void> {
    await this.clickElement(this.backHomeButton);
  }

  // ============================================================
  // SECTION 5: Data Retrieval
  // ============================================================

  /**
   * Get the confirmation header text (e.g., "Thank you for your order!")
   */
  async getConfirmationHeader(): Promise<string> {
    return await this.getText(this.completeHeader);
  }

  /**
   * Get the confirmation text/description
   */
  async getConfirmationText(): Promise<string> {
    return await this.getText(this.completeText);
  }

  /**
   * Check if the confirmation image is visible
   */
  async isConfirmationImageVisible(): Promise<boolean> {
    return await this.isVisible(this.ponyExpressImage);
  }

  /**
   * Check if the order is complete (confirmation header is visible)
   */
  async isOrderComplete(): Promise<boolean> {
    return await this.isVisible(this.completeHeader);
  }

  /**
   * Check if we are on the confirmation page
   */
  isOnConfirmationPage(): boolean {
    return this.getCurrentUrl().includes('checkout-complete.html');
  }

  /**
   * Get the page title text
   */
  async getPageTitleText(): Promise<string> {
    return await this.getText(this.pageTitle);
  }

  /**
   * Verify order completion by checking header text
   */
  async verifyOrderCompletion(): Promise<boolean> {
    const header = await this.getConfirmationHeader();
    return header.toLowerCase().includes('thank you');
  }
}
