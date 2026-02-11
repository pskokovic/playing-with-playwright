import { Page } from '@playwright/test';

/**
 * Base actions class providing common workflow utilities.
 * Actions coordinate page objects - no selectors allowed here.
 */
export abstract class BaseActions {
  constructor(protected readonly page: Page) {}

  // ============================================================
  // Retry Logic
  // ============================================================

  /**
   * Execute an action with retry logic
   * @param action - Async function to execute
   * @param options - Retry options
   * @returns Result of the action
   */
  async withRetry<T>(
    action: () => Promise<T>,
    options: RetryOptions = {}
  ): Promise<T> {
    const { maxAttempts = 3, delayMs = 1000, shouldRetry = () => true } = options;

    let lastError: Error | undefined;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await action();
      } catch (error) {
        lastError = error as Error;

        if (attempt === maxAttempts || !shouldRetry(lastError)) {
          throw lastError;
        }

        await this.wait(delayMs);
      }
    }

    throw lastError;
  }

  // ============================================================
  // Wait Utilities
  // ============================================================

  /**
   * Wait for a specified duration
   */
  async wait(ms: number): Promise<void> {
    await this.page.waitForTimeout(ms);
  }

  /**
   * Wait for page navigation to complete
   */
  async waitForNavigation(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Wait for a specific URL pattern
   * @param urlPattern - URL string or RegExp to wait for
   * @param timeout - Optional timeout in milliseconds
   */
  async waitForUrl(urlPattern: string | RegExp, timeout?: number): Promise<void> {
    await this.page.waitForURL(urlPattern, { timeout });
  }

  /**
   * Wait for network to be idle
   */
  async waitForNetworkIdle(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Wait for DOM content to be loaded
   */
  async waitForDomContentLoaded(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }

  // ============================================================
  // Navigation Helpers
  // ============================================================

  /**
   * Navigate to a URL path
   */
  async navigateTo(path: string): Promise<void> {
    await this.page.goto(path);
    await this.waitForNavigation();
  }

  /**
   * Get the current URL
   */
  getCurrentUrl(): string {
    return this.page.url();
  }

  /**
   * Check if current URL matches a pattern
   */
  isOnPage(urlPattern: string | RegExp): boolean {
    const currentUrl = this.getCurrentUrl();
    if (typeof urlPattern === 'string') {
      return currentUrl.includes(urlPattern);
    }
    return urlPattern.test(currentUrl);
  }

  /**
   * Reload the current page
   */
  async reloadPage(): Promise<void> {
    await this.page.reload();
    await this.waitForNavigation();
  }

  // ============================================================
  // Utility Methods
  // ============================================================

  /**
   * Take a screenshot
   */
  async takeScreenshot(name: string): Promise<Buffer> {
    return await this.page.screenshot({ path: `test-results/${name}.png` });
  }

  /**
   * Execute a function and return a structured result
   */
  async executeWithResult<T>(
    action: () => Promise<T>
  ): Promise<ActionResult<T>> {
    try {
      const data = await action();
      return { success: true, data };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  /**
   * Log action for debugging (when needed)
   */
  protected log(message: string): void {
    if (process.env.DEBUG) {
      console.log(`[Action] ${message}`);
    }
  }
}

// ============================================================
// Types
// ============================================================

/**
 * Options for retry logic
 */
export interface RetryOptions {
  /** Maximum number of attempts (default: 3) */
  maxAttempts?: number;
  /** Delay between attempts in milliseconds (default: 1000) */
  delayMs?: number;
  /** Function to determine if retry should continue */
  shouldRetry?: (error: Error) => boolean;
}

/**
 * Structured result from an action
 */
export interface ActionResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}
