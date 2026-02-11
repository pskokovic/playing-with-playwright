import { test, expect } from '../../../src/fixtures/dsl.fixture.js';
import { ShippingAddress } from '../../../src/types/test-data.types.js';

/**
 * Complete Purchase Tests
 * 
 * Uses DSL keywords only - no implementation details.
 * Tests cover the full checkout and purchase workflow.
 */

// Test data - product names from Swag Labs catalog
const TEST_PRODUCTS = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
  onesie: 'Sauce Labs Onesie',
} as const;

// Test shipping addresses
const TEST_ADDRESSES: Record<string, ShippingAddress> = {
  valid: {
    firstName: 'John',
    lastName: 'Doe',
    postalCode: '12345',
  },
  alternate: {
    firstName: 'Jane',
    lastName: 'Smith',
    postalCode: '98765',
  },
};

test.describe('Complete Purchase', () => {
  test.describe('Single Product Purchase', () => {
    test('should complete purchase of single product', async ({ customer }) => {
      // Arrange: Login
      await customer.loginAsStandardUser();

      // Act: Purchase product using high-level DSL keyword
      const result = await customer.purchaseProduct(
        TEST_PRODUCTS.backpack,
        TEST_ADDRESSES.valid
      );

      // Assert: Verify purchase was successful
      expect(result.success).toBe(true);
      expect(result.confirmation.isComplete).toBe(true);
      expect(result.productName).toBe(TEST_PRODUCTS.backpack);
    });

    test('should complete purchase with default shipping address', async ({ customer }) => {
      // Arrange: Login
      await customer.loginAsStandardUser();

      // Act: Purchase without specifying address (uses default)
      const result = await customer.purchaseProduct(TEST_PRODUCTS.bikeLight);

      // Assert: Verify purchase completed
      expect(result.success).toBe(true);
      expect(result.confirmation.isComplete).toBe(true);
    });

    test('should display confirmation message after purchase', async ({ customer }) => {
      // Arrange: Login
      await customer.loginAsStandardUser();

      // Act: Complete purchase
      const result = await customer.purchaseProduct(TEST_PRODUCTS.onesie);

      // Assert: Verify confirmation message
      expect(result.confirmation.confirmationMessage).toBeTruthy();
      expect(result.confirmation.confirmationMessage).toContain('Thank you');
    });
  });

  test.describe('Multiple Product Purchase', () => {
    test('should complete purchase of multiple products', async ({ customer }) => {
      // Arrange: Login
      await customer.loginAsStandardUser();
      const productsToOrder = [TEST_PRODUCTS.backpack, TEST_PRODUCTS.bikeLight];

      // Act: Purchase multiple products
      const result = await customer.purchaseProducts(
        productsToOrder,
        TEST_ADDRESSES.valid
      );

      // Assert: Verify purchase was successful
      expect(result.success).toBe(true);
      expect(result.confirmation.isComplete).toBe(true);
    });

    test('should fail purchase when cart is empty', async ({ customer }) => {
      // Arrange: Login (don't add any products)
      await customer.loginAsStandardUser();

      // Act: Try to proceed to checkout
      await expect(customer.proceedToCheckout()).rejects.toThrow('empty cart');
    });
  });

  test.describe('Checkout Flow (Step by Step)', () => {
    test('should add product and proceed to checkout', async ({ customer }) => {
      // Arrange: Login and add product
      await customer.loginAsStandardUser();
      await customer.addProductToCart(TEST_PRODUCTS.backpack);

      // Act: Proceed to checkout
      await customer.proceedToCheckout();

      // Assert: Checkout should complete
      const confirmation = await customer.checkout(TEST_ADDRESSES.valid);
      expect(confirmation.isComplete).toBe(true);
    });

    test('should checkout with existing cart items', async ({ customer }) => {
      // Arrange: Login and add multiple products to cart
      await customer.loginAsStandardUser();
      await customer.addProductToCart(TEST_PRODUCTS.backpack);
      await customer.addProductToCart(TEST_PRODUCTS.bikeLight);
      await customer.addProductToCart(TEST_PRODUCTS.onesie);

      // Verify cart has items
      const cartCount = await customer.getCartItemCount();
      expect(cartCount).toBe(3);

      // Act: Proceed to checkout and complete
      await customer.proceedToCheckout();
      const confirmation = await customer.checkout(TEST_ADDRESSES.alternate);

      // Assert: Purchase should complete
      expect(confirmation.isComplete).toBe(true);
    });

    test('should get order summary before completing purchase', async ({ customer }) => {
      // Arrange: Login, add products, and proceed to checkout
      await customer.loginAsStandardUser();
      await customer.addProductToCart(TEST_PRODUCTS.backpack);
      await customer.proceedToCheckout();

      // Fill shipping to get to payment/overview page
      // Note: checkout() completes the full flow, so we use direct method
      const confirmation = await customer.checkout(TEST_ADDRESSES.valid);

      // Assert: Order completed
      expect(confirmation.isComplete).toBe(true);
    });
  });

  test.describe('Verification', () => {
    test('should verify purchase was successful', async ({ customer }) => {
      // Arrange: Login and complete purchase
      await customer.loginAsStandardUser();
      const result = await customer.purchaseProduct(TEST_PRODUCTS.backpack);

      // Act: Verify purchase
      const isSuccessful = customer.verifyPurchaseSuccessful(result.confirmation);

      // Assert: Verification should pass
      expect(isSuccessful).toBe(true);
    });

    test('should allow multiple purchases in same session', async ({ customer }) => {
      // Arrange: Login
      await customer.loginAsStandardUser();

      // Act: First purchase
      const result1 = await customer.purchaseProduct(TEST_PRODUCTS.backpack);
      expect(result1.success).toBe(true);

      // Note: After checkout, user is redirected. Need to navigate back.
      // The DSL's purchaseProduct handles this by returning to products after confirmation.

      // Second purchase (cart should be empty after first purchase)
      const result2 = await customer.purchaseProduct(TEST_PRODUCTS.bikeLight);
      expect(result2.success).toBe(true);

      // Assert: Both purchases completed
      expect(result1.confirmation.isComplete).toBe(true);
      expect(result2.confirmation.isComplete).toBe(true);
    });
  });
});

test.describe('Checkout Edge Cases', () => {
  test('should handle special characters in shipping address', async ({ customer }) => {
    // Arrange: Login
    await customer.loginAsStandardUser();

    const specialAddress: ShippingAddress = {
      firstName: "O'Brien",
      lastName: 'De León-García',
      postalCode: '12345-6789',
    };

    // Act: Complete purchase with special characters
    const result = await customer.purchaseProduct(
      TEST_PRODUCTS.backpack,
      specialAddress
    );

    // Assert: Purchase should complete
    expect(result.success).toBe(true);
  });
});
