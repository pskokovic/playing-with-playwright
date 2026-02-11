import { Page } from '@playwright/test';
import { BaseActions, ActionResult } from './base.actions.js';
import { LoginPage } from '../pages/authentication/login.page.js';
import { ProductListPage } from '../pages/shopping/product-list.page.js';
import {
  LoginCredentials,
  AuthenticationResult,
  TestCredentials,
  UserType,
} from '../types/credentials.types.js';

/**
 * Authentication Actions - coordinates login/logout workflows.
 * Actions layer: orchestrates page objects without selectors.
 */
export class AuthenticationActions extends BaseActions {
  private readonly loginPage: LoginPage;
  private readonly productListPage: ProductListPage;

  constructor(page: Page) {
    super(page);
    this.loginPage = new LoginPage(page);
    this.productListPage = new ProductListPage(page);
  }

  // ============================================================
  // Login Workflows
  // ============================================================

  /**
   * Perform login with credentials
   * @param credentials - Username and password
   * @returns Authentication result with success status
   */
  async login(credentials: LoginCredentials): Promise<AuthenticationResult> {
    this.log(`Attempting login for user: ${credentials.username}`);

    await this.loginPage.goto();
    await this.loginPage.login(credentials.username, credentials.password);

    // Wait for either: redirect to inventory (success) OR error message appears (failure)
    await Promise.race([
      this.page.waitForURL(/inventory\.html/),
      this.loginPage.errorMessage.waitFor({ state: 'visible', timeout: 5000 }),
    ]);

    // Check if login was successful
    if (this.productListPage.isOnInventoryPage()) {
      return {
        success: true,
        user: {
          username: credentials.username,
          isLoggedIn: true,
        },
      };
    }

    // Login failed - get error message
    const errorMessage = await this.loginPage.getErrorMessage();
    return {
      success: false,
      errorMessage,
    };
  }

  /**
   * Login with a predefined user type
   * @param userType - Type of test user (standard_user, locked_out_user, etc.)
   * @returns Authentication result
   */
  async loginAs(userType: UserType): Promise<AuthenticationResult> {
    const credentials = TestCredentials[userType];
    return this.login(credentials);
  }

  /**
   * Login with retry logic for flaky scenarios
   * @param credentials - Username and password
   * @param maxAttempts - Maximum number of retry attempts
   * @returns Authentication result
   */
  async loginWithRetry(
    credentials: LoginCredentials,
    maxAttempts: number = 3
  ): Promise<AuthenticationResult> {
    return this.withRetry(
      async () => {
        const result = await this.login(credentials);
        if (!result.success) {
          throw new Error(result.errorMessage || 'Login failed');
        }
        return result;
      },
      {
        maxAttempts,
        delayMs: 1000,
        shouldRetry: (error) => !error.message.includes('locked out'),
      }
    );
  }

  // ============================================================
  // Logout Workflows
  // ============================================================

  /**
   * Perform logout via the menu
   * @returns Action result indicating success
   */
  async logout(): Promise<ActionResult<void>> {
    this.log('Attempting logout');

    return this.executeWithResult(async () => {
      await this.productListPage.clickLogout();
      
      // Wait for redirect to login page
      await this.waitForUrl(/saucedemo\.com\/?$/, 5000);

      // Verify we're back on login page
      if (!this.loginPage.isOnLoginPage()) {
        throw new Error('Logout failed - not redirected to login page');
      }
    });
  }

  /**
   * Logout with retry logic
   * @returns Action result indicating success
   */
  async logoutWithRetry(): Promise<ActionResult<void>> {
    return this.withRetry(
      async () => {
        const result = await this.logout();
        if (!result.success) {
          throw new Error(result.error || 'Logout failed');
        }
        return result;
      },
      { maxAttempts: 2, delayMs: 500 }
    );
  }

  // ============================================================
  // State Checks
  // ============================================================

  /**
   * Check if user is currently logged in
   * @returns True if on any authenticated page (not on login page)
   */
  isLoggedIn(): boolean {
    const url = this.getCurrentUrl();
    // User is logged in if they're on any page other than login
    return url.includes('saucedemo.com') && 
           !this.loginPage.isOnLoginPage();
  }

  /**
   * Check if user is on login page (not logged in)
   * @returns True if on login page
   */
  isOnLoginPage(): boolean {
    return this.loginPage.isOnLoginPage();
  }

  /**
   * Get current authentication state
   * @returns Current auth state details
   */
  async getAuthState(): Promise<AuthState> {
    const isLoggedIn = this.isLoggedIn();
    const isOnLogin = this.isOnLoginPage();

    return {
      isLoggedIn,
      isOnLoginPage: isOnLogin,
      currentUrl: this.getCurrentUrl(),
    };
  }

  // ============================================================
  // Combined Workflows
  // ============================================================

  /**
   * Ensure user is logged in (login if not already)
   * @param credentials - Credentials to use if login needed
   * @returns Authentication result
   */
  async ensureLoggedIn(credentials: LoginCredentials): Promise<AuthenticationResult> {
    if (this.isLoggedIn()) {
      this.log('Already logged in');
      return {
        success: true,
        user: {
          username: credentials.username,
          isLoggedIn: true,
        },
      };
    }

    return this.login(credentials);
  }

  /**
   * Ensure user is logged out (logout if currently logged in)
   * @returns Action result indicating success
   */
  async ensureLoggedOut(): Promise<ActionResult<void>> {
    if (!this.isLoggedIn()) {
      this.log('Already logged out');
      return { success: true };
    }

    return this.logout();
  }

  /**
   * Perform fresh login (logout first if logged in)
   * @param credentials - Credentials for login
   * @returns Authentication result
   */
  async freshLogin(credentials: LoginCredentials): Promise<AuthenticationResult> {
    await this.ensureLoggedOut();
    return this.login(credentials);
  }
}

// ============================================================
// Types
// ============================================================

/**
 * Current authentication state
 */
export interface AuthState {
  isLoggedIn: boolean;
  isOnLoginPage: boolean;
  currentUrl: string;
}
