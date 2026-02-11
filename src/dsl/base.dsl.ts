import { Page } from '@playwright/test';
import { AuthenticationActions } from '../actions/authentication.actions.js';
import { LoginCredentials, UserType, TestCredentials } from '../types/credentials.types.js';

/**
 * Base DSL class providing common functionality for all actors.
 * 
 * Design Principles:
 * - DRY: Common authentication logic shared across all DSL classes
 * - Single Responsibility: Handles authentication state tracking
 * - Open/Closed: Extendable by actor-specific DSL classes
 * 
 * Features:
 * - Automatic authentication state tracking
 * - Cleanup/teardown support for test isolation
 * - Business-friendly method naming
 */
export abstract class BaseDSL {
  protected readonly page: Page;
  protected readonly authActions: AuthenticationActions;
  
  // Authentication state tracking for cleanup
  private _isAuthenticated: boolean = false;
  private _currentUsername: string | null = null;

  constructor(page: Page) {
    this.page = page;
    this.authActions = new AuthenticationActions(page);
  }

  // ============================================================
  // Authentication State (Protected for subclass access)
  // ============================================================

  /**
   * Check if the actor is currently authenticated
   */
  get isAuthenticated(): boolean {
    return this._isAuthenticated;
  }

  /**
   * Get the current username if authenticated
   */
  get currentUsername(): string | null {
    return this._currentUsername;
  }

  /**
   * Update authentication state after login
   */
  protected setAuthenticated(username: string): void {
    this._isAuthenticated = true;
    this._currentUsername = username;
  }

  /**
   * Clear authentication state after logout
   */
  protected clearAuthenticated(): void {
    this._isAuthenticated = false;
    this._currentUsername = null;
  }

  // ============================================================
  // Core Authentication Operations (Business Language)
  // ============================================================

  /**
   * Login with credentials
   * @param credentials - Username and password
   * @throws Error if login fails
   */
  async login(credentials: LoginCredentials): Promise<void> {
    const result = await this.authActions.login(credentials);
    
    if (!result.success) {
      throw new Error(`Login failed: ${result.errorMessage || 'Unknown error'}`);
    }
    
    this.setAuthenticated(credentials.username);
  }

  /**
   * Login as a predefined user type
   * @param userType - The type of user to login as
   * @throws Error if login fails
   */
  async loginAs(userType: UserType): Promise<void> {
    const credentials = TestCredentials[userType];
    await this.login(credentials);
  }

  /**
   * Login as standard user (convenience method)
   * @throws Error if login fails
   */
  async loginAsStandardUser(): Promise<void> {
    await this.loginAs('standard_user');
  }

  /**
   * Logout from the application
   * @throws Error if logout fails
   */
  async logout(): Promise<void> {
    if (!this._isAuthenticated) {
      // Already logged out, nothing to do
      return;
    }

    const result = await this.authActions.logout();
    
    if (!result.success) {
      throw new Error(`Logout failed: ${result.error || 'Unknown error'}`);
    }
    
    this.clearAuthenticated();
  }

  /**
   * Ensure user is logged out (safe to call anytime).
   * This is the preferred teardown method - only logs out if authenticated.
   * Does not throw errors, suitable for use in finally blocks.
   */
  async ensureLoggedOut(): Promise<void> {
    if (!this._isAuthenticated) {
      return; // Already logged out
    }

    try {
      await this.authActions.ensureLoggedOut();
    } catch {
      // Ignore errors - user might have navigated away or session expired
    } finally {
      this.clearAuthenticated();
    }
  }

  // ============================================================
  // Verification Operations (Business Language)
  // ============================================================

  /**
   * Verify the actor is currently logged in
   * @returns True if logged in
   */
  verifyIsLoggedIn(): boolean {
    return this.authActions.isLoggedIn();
  }

  /**
   * Verify the actor is on the login page
   * @returns True if on login page
   */
  verifyIsOnLoginPage(): boolean {
    return this.authActions.isOnLoginPage();
  }

  // ============================================================
  // Cleanup / Teardown
  // ============================================================

  /**
   * Cleanup method to be called after each test.
   * Ensures proper logout if user is still authenticated.
   * 
   * This method is safe to call multiple times and will not throw
   * if the user is already logged out.
   */
  async cleanup(): Promise<void> {
    if (this._isAuthenticated) {
      try {
        // Try to logout gracefully
        await this.authActions.ensureLoggedOut();
      } catch {
        // Ignore cleanup errors - test might have already navigated away
        // or session might be invalid
      } finally {
        this.clearAuthenticated();
      }
    }
  }

  /**
   * Alias for cleanup (semantic alternative)
   */
  async teardown(): Promise<void> {
    await this.cleanup();
  }
}

// ============================================================
// Types
// ============================================================

/**
 * Result of a DSL operation
 */
export interface DSLOperationResult<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}
