import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base/base.page.js';

/**
 * Login Page Object for Swag Labs authentication.
 * Structure: Selectors → Locators → Constructor → Actions → Data Retrieval
 */
export class LoginPage extends BasePage {
  // ============================================================
  // SECTION 1: Selectors
  // ============================================================

  private static readonly SELECTORS = {
    usernameInput: '[data-test="username"]',
    passwordInput: '[data-test="password"]',
    loginButton: '[data-test="login-button"]',
    errorMessage: '[data-test="error"]',
    errorButton: '.error-button',
    logo: '.login_logo',
  } as const;

  // ============================================================
  // SECTION 2: Locators
  // ============================================================

  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly errorButton: Locator;
  readonly logo: Locator;

  // ============================================================
  // SECTION 3: Constructor
  // ============================================================

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.locator(LoginPage.SELECTORS.usernameInput);
    this.passwordInput = page.locator(LoginPage.SELECTORS.passwordInput);
    this.loginButton = page.locator(LoginPage.SELECTORS.loginButton);
    this.errorMessage = page.locator(LoginPage.SELECTORS.errorMessage);
    this.errorButton = page.locator(LoginPage.SELECTORS.errorButton);
    this.logo = page.locator(LoginPage.SELECTORS.logo);
  }

  // ============================================================
  // SECTION 4: Actions
  // ============================================================

  /**
   * Navigate to the login page
   */
  async goto(): Promise<void> {
    await this.navigate('/');
  }

  /**
   * Enter username in the username field
   */
  async enterUsername(username: string): Promise<void> {
    await this.fillInput(this.usernameInput, username);
  }

  /**
   * Enter password in the password field
   */
  async enterPassword(password: string): Promise<void> {
    await this.fillInput(this.passwordInput, password);
  }

  /**
   * Click the login button
   */
  async clickLogin(): Promise<void> {
    await this.clickElement(this.loginButton);
  }

  /**
   * Perform complete login with username and password
   */
  async login(username: string, password: string): Promise<void> {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickLogin();
  }

  /**
   * Clear the username field
   */
  async clearUsername(): Promise<void> {
    await this.usernameInput.clear();
  }

  /**
   * Clear the password field
   */
  async clearPassword(): Promise<void> {
    await this.passwordInput.clear();
  }

  /**
   * Dismiss the error message by clicking the X button
   */
  async dismissError(): Promise<void> {
    await this.clickElement(this.errorButton);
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
   * Check if login button is enabled
   */
  async isLoginButtonEnabled(): Promise<boolean> {
    return await this.isEnabled(this.loginButton);
  }

  /**
   * Get the current username value
   */
  async getUsernameValue(): Promise<string> {
    return await this.getInputValue(this.usernameInput);
  }

  /**
   * Get the current password value
   */
  async getPasswordValue(): Promise<string> {
    return await this.getInputValue(this.passwordInput);
  }

  /**
   * Check if we are on the login page
   */
  isOnLoginPage(): boolean {
    return this.getCurrentUrl().includes('saucedemo.com') && 
           !this.getCurrentUrl().includes('inventory');
  }

  /**
   * Get the logo text
   */
  async getLogoText(): Promise<string> {
    return await this.getText(this.logo);
  }
}
