import { test as base } from '@playwright/test';
import { CustomerDSL } from '../dsl/actors/customer.dsl.js';
import { AdminDSL } from '../dsl/actors/admin.dsl.js';

/**
 * Extended Playwright test fixtures with DSL actors.
 * 
 * Features:
 * - Automatic cleanup/teardown after each test (logout if authenticated)
 * - Pre-configured DSL instances ready for use
 * - Test isolation through proper cleanup
 * 
 * Usage:
 * ```typescript
 * import { test, expect } from '../fixtures/dsl.fixture.js';
 * 
 * test('customer can purchase product', async ({ customer }) => {
 *   await customer.loginAsStandardUser();
 *   await customer.purchaseProduct('Sauce Labs Backpack');
 *   // Automatic logout happens after test
 * });
 * ```
 */

// ============================================================
// Type Definitions for Fixtures
// ============================================================

/**
 * Custom fixture types extending Playwright's base fixtures
 */
export interface DSLFixtures {
  /**
   * CustomerDSL instance for customer-focused tests.
   * Automatically cleaned up (logged out) after each test.
   */
  customer: CustomerDSL;
  
  /**
   * AdminDSL instance for admin-focused tests.
   * Automatically cleaned up (logged out) after each test.
   */
  admin: AdminDSL;
}

// ============================================================
// Fixture Implementation
// ============================================================

/**
 * Extended test object with DSL fixtures.
 * Use this instead of @playwright/test's default test.
 */
export const test = base.extend<DSLFixtures>({
  /**
   * Customer DSL fixture with automatic teardown.
   * 
   * The fixture:
   * 1. Creates a new CustomerDSL instance
   * 2. Yields it to the test
   * 3. After test completes, calls cleanup() to logout if needed
   */
  customer: async ({ page }, use) => {
    // Setup: Create the DSL instance
    const customer = new CustomerDSL(page);
    
    try {
      // Run the test with the fixture
      await use(customer);
    } finally {
      // Teardown: Logout if user is authenticated (always runs)
      await customer.ensureLoggedOut();
    }
  },

  /**
   * Admin DSL fixture with automatic teardown.
   * 
   * The fixture:
   * 1. Creates a new AdminDSL instance
   * 2. Yields it to the test
   * 3. After test completes, calls cleanup() to logout if needed
   */
  admin: async ({ page }, use) => {
    // Setup: Create the DSL instance
    const admin = new AdminDSL(page);
    
    try {
      // Run the test with the fixture
      await use(admin);
    } finally {
      // Teardown: Logout if user is authenticated (always runs)
      await admin.ensureLoggedOut();
    }
  },
});

/**
 * Re-export expect from Playwright for convenience.
 * Tests can import both test and expect from this single file.
 */
export { expect } from '@playwright/test';

// ============================================================
// Additional Fixture Configurations
// ============================================================

/**
 * Test with pre-authenticated customer.
 * Use when you need a customer already logged in.
 * 
 * Usage:
 * ```typescript
 * import { authenticatedTest } from '../fixtures/dsl.fixture.js';
 * 
 * authenticatedTest('logged in customer can add to cart', async ({ customer }) => {
 *   // Customer is already logged in
 *   await customer.addProductToCart('Sauce Labs Backpack');
 * });
 * ```
 */
export const authenticatedTest = test.extend<DSLFixtures>({
  customer: async ({ page }, use) => {
    const customer = new CustomerDSL(page);
    
    // Pre-authenticate
    await customer.loginAsStandardUser();
    
    try {
      // Run the test
      await use(customer);
    } finally {
      // Teardown: Logout if still authenticated
      await customer.ensureLoggedOut();
    }
  },
});

/**
 * Test with fresh browser context (no session).
 * Useful for tests that need complete isolation.
 */
export const isolatedTest = test.extend<DSLFixtures>({
  customer: async ({ browser }, use) => {
    // Create a fresh context
    const context = await browser.newContext();
    const page = await context.newPage();
    const customer = new CustomerDSL(page);
    
    try {
      // Run the test
      await use(customer);
    } finally {
      // Teardown: Logout and close context
      await customer.ensureLoggedOut();
      await context.close();
    }
  },
  
  admin: async ({ browser }, use) => {
    // Create a fresh context
    const context = await browser.newContext();
    const page = await context.newPage();
    const admin = new AdminDSL(page);
    
    try {
      // Run the test
      await use(admin);
    } finally {
      // Teardown: Logout and close context
      await admin.ensureLoggedOut();
      await context.close();
    }
  },
});

// ============================================================
// Helper Functions
// ============================================================

/**
 * Create a CustomerDSL instance manually (for custom scenarios).
 * Note: You are responsible for calling cleanup() when done.
 * 
 * @param page - Playwright Page instance
 * @returns CustomerDSL instance
 */
export function createCustomer(page: import('@playwright/test').Page): CustomerDSL {
  return new CustomerDSL(page);
}

/**
 * Create an AdminDSL instance manually (for custom scenarios).
 * Note: You are responsible for calling cleanup() when done.
 * 
 * @param page - Playwright Page instance
 * @returns AdminDSL instance
 */
export function createAdmin(page: import('@playwright/test').Page): AdminDSL {
  return new AdminDSL(page);
}
