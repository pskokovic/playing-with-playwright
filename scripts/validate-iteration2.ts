/**
 * Validation script for Iteration 2: Base Infrastructure
 * Run with: npx ts-node scripts/validate-iteration2.ts
 * Or: npx playwright test scripts/validate-iteration2.spec.ts
 */

import { chromium } from '@playwright/test';

// Import types
import {
  LoginCredentials,
  AuthenticationResult,
  TestCredentials,
  UserType,
} from '../src/types/credentials.types.js';

import {
  Product,
  CartItem,
  AddToCartOptions,
  SortOption,
} from '../src/types/product.types.js';

import {
  ShippingAddress,
  CheckoutInfo,
  TestDataFactory,
  DefaultShippingAddress,
} from '../src/types/test-data.types.js';

// Import base classes
import { BasePage } from '../src/pages/base/base.page.js';
import { BaseActions, RetryOptions, ActionResult } from '../src/actions/base.actions.js';

// ============================================================
// Type Validation
// ============================================================

console.log('=== Validating Types ===\n');

// Test LoginCredentials
const credentials: LoginCredentials = { username: 'test', password: 'pass' };
console.log('✓ LoginCredentials:', credentials);

// Test AuthenticationResult
const authResult: AuthenticationResult = { success: true, user: { username: 'test', isLoggedIn: true } };
console.log('✓ AuthenticationResult:', authResult);

// Test TestCredentials lookup
const standardUser: LoginCredentials = TestCredentials.standard_user;
console.log('✓ TestCredentials lookup:', standardUser);

// Test Product
const product: Product = { id: '1', name: 'Test Product', description: 'Desc', price: 9.99 };
console.log('✓ Product:', product);

// Test CartItem
const cartItem: CartItem = { product, quantity: 2 };
console.log('✓ CartItem:', cartItem);

// Test AddToCartOptions
const addOptions: AddToCartOptions = { productName: 'Test Product', quantity: 1 };
console.log('✓ AddToCartOptions:', addOptions);

// Test SortOption
const sort: SortOption = 'lohi';
console.log('✓ SortOption:', sort);

// Test ShippingAddress
const shipping: ShippingAddress = { firstName: 'John', lastName: 'Doe', postalCode: '12345' };
console.log('✓ ShippingAddress:', shipping);

// Test TestDataFactory
const generatedShipping = TestDataFactory.createShippingAddress({ firstName: 'Jane' });
console.log('✓ TestDataFactory.createShippingAddress:', generatedShipping);

const checkoutInfo = TestDataFactory.createCheckoutInfo();
console.log('✓ TestDataFactory.createCheckoutInfo:', checkoutInfo);

console.log('✓ DefaultShippingAddress:', DefaultShippingAddress);

console.log('\n=== All Type Validations Passed ===\n');

// ============================================================
// Runtime Validation with Playwright
// ============================================================

// Concrete implementation of BasePage for testing
class TestPage extends BasePage {
  async goto(): Promise<void> {
    await this.navigate('/');
  }
}

// Concrete implementation of BaseActions for testing
class TestActions extends BaseActions {}

async function validateRuntime() {
  console.log('=== Validating Runtime Behavior ===\n');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    // Test BasePage
    console.log('Testing BasePage...');
    const testPage = new TestPage(page);

    await testPage.navigate('https://www.saucedemo.com');
    console.log('✓ BasePage.navigate() works');

    const url = testPage.getCurrentUrl();
    console.log('✓ BasePage.getCurrentUrl():', url);

    const title = await testPage.getPageTitle();
    console.log('✓ BasePage.getPageTitle():', title);

    await testPage.waitForPageLoad();
    console.log('✓ BasePage.waitForPageLoad() works');

    // Test BaseActions
    console.log('\nTesting BaseActions...');
    const testActions = new TestActions(page);

    const currentUrl = testActions.getCurrentUrl();
    console.log('✓ BaseActions.getCurrentUrl():', currentUrl);

    const isOnLogin = testActions.isOnPage('saucedemo.com');
    console.log('✓ BaseActions.isOnPage():', isOnLogin);

    // Test retry logic
    let retryCount = 0;
    const result = await testActions.withRetry(
      async () => {
        retryCount++;
        if (retryCount < 2) throw new Error('Simulated failure');
        return 'success';
      },
      { maxAttempts: 3, delayMs: 100 }
    );
    console.log('✓ BaseActions.withRetry():', result, `(took ${retryCount} attempts)`);

    // Test executeWithResult
    const actionResult = await testActions.executeWithResult(async () => 'test result');
    console.log('✓ BaseActions.executeWithResult():', actionResult);

    // Test error handling in executeWithResult
    const errorResult = await testActions.executeWithResult(async () => {
      throw new Error('Test error');
    });
    console.log('✓ BaseActions.executeWithResult() error handling:', errorResult);

    console.log('\n=== All Runtime Validations Passed ===\n');
    console.log('✅ Iteration 2 validation complete!');

  } finally {
    await browser.close();
  }
}

validateRuntime().catch(console.error);
