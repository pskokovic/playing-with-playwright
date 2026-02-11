import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base/base.page.js';
import { ShippingAddress } from '../../types/test-data.types.js';

/**
 * Shipping Page Object for Swag Labs checkout step one.
 * Structure: Selectors → Locators → Constructor → Actions → Data Retrieval
 */
export class ShippingPage extends BasePage {
  // ============================================================
  // SECTION 1: Selectors
  // ============================================================

  private static readonly SELECTORS = {
    // Header
    pageTitle: '.title',

    // Form fields
    firstNameInput: '[data-test="firstName"]',
    lastNameInput: '[data-test="lastName"]',
    postalCodeInput: '[data-test="postalCode"]',

    // Error
    errorMessage: '[data-test="error"]',
    errorButton: '.error-button',

    // Actions
    cancelButton: '[data-test="cancel"]',
    continueButton: '[data-test="continue"]',
  } as const;

  // ============================================================
  // SECTION 2: Locators
  // ============================================================

  // Header
  readonly pageTitle: Locator;

  // Form fields
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;

  // Error
  readonly errorMessage: Locator;
  readonly errorButton: Locator;

  // Actions
  readonly cancelButton: Locator;
  readonly continueButton: Locator;

  // ============================================================
  // SECTION 3: Constructor
  // ============================================================

  constructor(page: Page) {
    super(page);

    // Header
    this.pageTitle = page.locator(ShippingPage.SELECTORS.pageTitle);

    // Form fields
    this.firstNameInput = page.locator(ShippingPage.SELECTORS.firstNameInput);
    this.lastNameInput = page.locator(ShippingPage.SELECTORS.lastNameInput);
    this.postalCodeInput = page.locator(ShippingPage.SELECTORS.postalCodeInput);

    // Error
    this.errorMessage = page.locator(ShippingPage.SELECTORS.errorMessage);
    this.errorButton = page.locator(ShippingPage.SELECTORS.errorButton);

    // Actions
    this.cancelButton = page.locator(ShippingPage.SELECTORS.cancelButton);
    this.continueButton = page.locator(ShippingPage.SELECTORS.continueButton);
  }

  // ============================================================
  // SECTION 4: Actions
  // ============================================================

  /**
   * Navigate to the shipping page (checkout step one)
   */
  async goto(): Promise<void> {
    await this.navigate('/checkout-step-one.html');
  }

  /**
   * Enter first name
   */
  async enterFirstName(firstName: string): Promise<void> {
    await this.fillInput(this.firstNameInput, firstName);
  }

  /**
   * Enter last name
   */
  async enterLastName(lastName: string): Promise<void> {
    await this.fillInput(this.lastNameInput, lastName);
  }

  /**
   * Enter postal code
   */
  async enterPostalCode(postalCode: string): Promise<void> {
    await this.fillInput(this.postalCodeInput, postalCode);
  }

  /**
   * Fill the complete shipping form
   */
  async fillShippingForm(address: ShippingAddress): Promise<void> {
    await this.enterFirstName(address.firstName);
    await this.enterLastName(address.lastName);
    await this.enterPostalCode(address.postalCode);
  }

  /**
   * Click Continue to proceed to the next step
   */
  async clickContinue(): Promise<void> {
    await this.clickElement(this.continueButton);
  }

  /**
   * Click Cancel to go back
   */
  async clickCancel(): Promise<void> {
    await this.clickElement(this.cancelButton);
  }

  /**
   * Dismiss the error message
   */
  async dismissError(): Promise<void> {
    await this.clickElement(this.errorButton);
  }

  /**
   * Complete shipping step: fill form and continue
   */
  async completeShippingStep(address: ShippingAddress): Promise<void> {
    await this.fillShippingForm(address);
    await this.clickContinue();
  }

  // ============================================================
  // SECTION 5: Data Retrieval
  // ============================================================

  /**
   * Get the error message text
   */
  async getErrorMessage(): Promise<string> {
    return await this.getText(this.errorMessage);
  }

  /**
   * Check if error message is displayed
   */
  async isErrorDisplayed(): Promise<boolean> {
    return await this.isVisible(this.errorMessage);
  }

  /**
   * Get the current first name value
   */
  async getFirstNameValue(): Promise<string> {
    return await this.getInputValue(this.firstNameInput);
  }

  /**
   * Get the current last name value
   */
  async getLastNameValue(): Promise<string> {
    return await this.getInputValue(this.lastNameInput);
  }

  /**
   * Get the current postal code value
   */
  async getPostalCodeValue(): Promise<string> {
    return await this.getInputValue(this.postalCodeInput);
  }

  /**
   * Check if we are on the shipping page
   */
  isOnShippingPage(): boolean {
    return this.getCurrentUrl().includes('checkout-step-one.html');
  }

  /**
   * Get the page title text
   */
  async getPageTitleText(): Promise<string> {
    return await this.getText(this.pageTitle);
  }
}
