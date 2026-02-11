import { test, expect } from '../../src/fixtures/dsl.fixture.js';
import { ShippingAddress } from '../../src/types/test-data.types.js';

/**
 * Smoke Test Suite - Critical Path Verification
 * 
 * These tests cover the essential user journeys and should be run:
 * - Before deployments
 * - After environment changes
 * - As quick health checks
 * 
 * Run with: npx playwright test --grep @smoke
 * 
 * Uses DSL keywords only - no implementation details.
 */

// Smoke test data - minimal set needed for critical paths
const SMOKE_TEST_DATA = {
  product: 'Sauce Labs Backpack',
  alternateProduct: 'Sauce Labs Bike Light',
  shippingAddress: {
    firstName: 'Smoke',
    lastName: 'Test',
    postalCode: '99999',
  } as ShippingAddress,
};

test.describe('Smoke Tests @smoke', () => {
  /**
   * SMOKE TEST 1: Authentication
   * Verifies: User can login and logout
   * Critical Path: Auth flow is foundation for all features
   */
  test('authentication flow @smoke @auth', async ({ customer }) => {
    // Login
    await customer.loginAsStandardUser();
    expect(customer.isAuthenticated).toBe(true);
    expect(customer.verifyIsLoggedIn()).toBe(true);

    // Logout
    await customer.logout();
    expect(customer.isAuthenticated).toBe(false);
    expect(customer.verifyIsOnLoginPage()).toBe(true);
  });

  /**
   * SMOKE TEST 2: Product Catalog
   * Verifies: Products are visible and searchable
   * Critical Path: Users must be able to browse products
   */
  test('product catalog access @smoke @catalog', async ({ customer }) => {
    // Login and view products
    await customer.loginAsStandardUser();

    // Verify products are visible
    const products = await customer.viewAllProducts();
    expect(products.length).toBeGreaterThan(0);

    // Verify search works
    const found = await customer.searchForProduct(SMOKE_TEST_DATA.product);
    expect(found).toBe(true);
  });

  /**
   * SMOKE TEST 3: Add to Cart
   * Verifies: Products can be added to cart
   * Critical Path: Cart functionality is prerequisite for checkout
   */
  test('add to cart functionality @smoke @cart', async ({ customer }) => {
    // Login
    await customer.loginAsStandardUser();

    // Add product to cart
    await customer.addProductToCart(SMOKE_TEST_DATA.product);

    // Verify product is in cart
    const cartCount = await customer.getCartItemCount();
    expect(cartCount).toBe(1);

    const inCart = await customer.hasProductInCart(SMOKE_TEST_DATA.product);
    expect(inCart).toBe(true);
  });

  /**
   * SMOKE TEST 4: View Cart
   * Verifies: Cart contents can be viewed
   * Critical Path: Users must be able to review before checkout
   */
  test('view cart contents @smoke @cart', async ({ customer }) => {
    // Login and add product
    await customer.loginAsStandardUser();
    await customer.addProductToCart(SMOKE_TEST_DATA.product);

    // View cart
    const cart = await customer.viewCart();

    // Verify cart contents
    expect(cart.isEmpty).toBe(false);
    expect(cart.itemCount).toBe(1);
    expect(cart.items[0].name).toBe(SMOKE_TEST_DATA.product);
    expect(cart.items[0].price).toBeTruthy();
  });

  /**
   * SMOKE TEST 5: Complete Purchase
   * Verifies: Full checkout flow works
   * Critical Path: Revenue-generating flow - most critical
   */
  test('complete purchase flow @smoke @checkout @critical', async ({ customer }) => {
    // Login
    await customer.loginAsStandardUser();

    // Complete entire purchase using high-level DSL keyword
    const result = await customer.purchaseProduct(
      SMOKE_TEST_DATA.product,
      SMOKE_TEST_DATA.shippingAddress
    );

    // Verify purchase completed
    expect(result.success).toBe(true);
    expect(result.confirmation.isComplete).toBe(true);
    expect(result.confirmation.confirmationMessage).toBeTruthy();
  });
});

/**
 * Extended Smoke Tests
 * 
 * Additional critical paths that may be included in extended smoke runs.
 * Run with: npx playwright test --grep "@smoke|@extended"
 */
test.describe('Extended Smoke Tests @extended', () => {
  /**
   * EXTENDED: Multi-product purchase
   * Verifies: Multiple items can be purchased together
   */
  test('multi-product purchase @extended @checkout', async ({ customer }) => {
    // Login
    await customer.loginAsStandardUser();

    // Purchase multiple products
    const result = await customer.purchaseProducts(
      [SMOKE_TEST_DATA.product, SMOKE_TEST_DATA.alternateProduct],
      SMOKE_TEST_DATA.shippingAddress
    );

    // Verify purchase completed
    expect(result.success).toBe(true);
    expect(result.confirmation.isComplete).toBe(true);
  });

  /**
   * EXTENDED: Product sorting
   * Verifies: Sorting functionality works
   */
  test('product sorting @extended @catalog', async ({ customer }) => {
    // Login
    await customer.loginAsStandardUser();

    // Sort by price low-to-high
    const sortedNames = await customer.sortProductsBy('lohi');

    // Verify sorting occurred (first item should be cheapest)
    expect(sortedNames.length).toBeGreaterThan(0);
    expect(sortedNames[0]).toBe('Sauce Labs Onesie'); // $7.99 - cheapest
  });

  /**
   * EXTENDED: Cart modification
   * Verifies: Items can be removed from cart
   */
  test('cart modification @extended @cart', async ({ customer }) => {
    // Login and add products
    await customer.loginAsStandardUser();
    await customer.addProductToCart(SMOKE_TEST_DATA.product);
    await customer.addProductToCart(SMOKE_TEST_DATA.alternateProduct);
    expect(await customer.getCartItemCount()).toBe(2);

    // Remove one product
    await customer.removeProductFromCart(SMOKE_TEST_DATA.product);

    // Verify removal
    expect(await customer.getCartItemCount()).toBe(1);
    expect(await customer.hasProductInCart(SMOKE_TEST_DATA.product)).toBe(false);
    expect(await customer.hasProductInCart(SMOKE_TEST_DATA.alternateProduct)).toBe(true);
  });
});

/**
 * Negative Smoke Tests
 * 
 * Quick verification that error handling works.
 * Run with: npx playwright test --grep @negative
 */
test.describe('Negative Smoke Tests @negative', () => {
  /**
   * NEGATIVE: Invalid login
   * Verifies: Invalid credentials are rejected
   */
  test('invalid login rejected @negative @auth', async ({ customer }) => {
    // Attempt invalid login
    await expect(
      customer.login({ username: 'invalid', password: 'invalid' })
    ).rejects.toThrow('Login failed');

    // Verify user is not authenticated
    expect(customer.isAuthenticated).toBe(false);
  });

  /**
   * NEGATIVE: Empty cart checkout
   * Verifies: Cannot checkout with empty cart
   */
  test('empty cart checkout blocked @negative @checkout', async ({ customer }) => {
    // Login but don't add products
    await customer.loginAsStandardUser();

    // Attempt to checkout with empty cart
    await expect(customer.proceedToCheckout()).rejects.toThrow('empty cart');
  });
});
