import { test, expect } from '../../../src/fixtures/dsl.fixture.js';

/**
 * Add to Cart Tests
 * 
 * Uses DSL keywords only - no implementation details.
 * Tests cover cart management and product selection.
 */

// Test data - product names from Swag Labs catalog
const TEST_PRODUCTS = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
  boltTShirt: 'Sauce Labs Bolt T-Shirt',
  onesie: 'Sauce Labs Onesie',
} as const;

test.describe('Shopping Cart', () => {
  test.describe('Add to Cart', () => {
    test('should add single product to cart', async ({ customer }) => {
      // Arrange: Login
      await customer.loginAsStandardUser();

      // Act: Add product to cart
      await customer.addProductToCart(TEST_PRODUCTS.backpack);

      // Assert: Verify product is in cart
      const cartCount = await customer.getCartItemCount();
      expect(cartCount).toBe(1);

      const inCart = await customer.hasProductInCart(TEST_PRODUCTS.backpack);
      expect(inCart).toBe(true);
    });

    test('should add multiple products to cart', async ({ customer }) => {
      // Arrange: Login
      await customer.loginAsStandardUser();
      const productsToAdd = [TEST_PRODUCTS.backpack, TEST_PRODUCTS.bikeLight];

      // Act: Add multiple products
      const result = await customer.addProductsToCart(productsToAdd);

      // Assert: Verify all products were added
      expect(result.added).toHaveLength(2);
      expect(result.failed).toHaveLength(0);
      expect(result.cartItemCount).toBe(2);
    });

    test('should fail to add non-existent product', async ({ customer }) => {
      // Arrange: Login
      await customer.loginAsStandardUser();

      // Act & Assert: Adding non-existent product should throw
      await expect(
        customer.addProductToCart('NonExistent Product')
      ).rejects.toThrow('Failed to add');
    });

    test('should fail to add already-added product', async ({ customer }) => {
      // Arrange: Login and add product
      await customer.loginAsStandardUser();
      await customer.addProductToCart(TEST_PRODUCTS.backpack);

      // Act & Assert: Adding same product again should fail
      await expect(
        customer.addProductToCart(TEST_PRODUCTS.backpack)
      ).rejects.toThrow('already in cart');
    });

    test('should track partial failures when adding multiple products', async ({ customer }) => {
      // Arrange: Login and add one product first
      await customer.loginAsStandardUser();
      await customer.addProductToCart(TEST_PRODUCTS.backpack);

      // Act: Try to add mix of valid and already-added products
      const productsToAdd = [TEST_PRODUCTS.backpack, TEST_PRODUCTS.bikeLight];
      const result = await customer.addProductsToCart(productsToAdd);

      // Assert: Backpack should fail (already added), Bike Light should succeed
      expect(result.added).toContain(TEST_PRODUCTS.bikeLight);
      expect(result.failed).toContain(TEST_PRODUCTS.backpack);
    });
  });

  test.describe('View Cart', () => {
    test('should display empty cart', async ({ customer }) => {
      // Arrange: Login
      await customer.loginAsStandardUser();

      // Act: View cart
      const cart = await customer.viewCart();

      // Assert: Cart should be empty
      expect(cart.isEmpty).toBe(true);
      expect(cart.itemCount).toBe(0);
      expect(cart.items).toHaveLength(0);
    });

    test('should display cart with products', async ({ customer }) => {
      // Arrange: Login and add products
      await customer.loginAsStandardUser();
      await customer.addProductToCart(TEST_PRODUCTS.backpack);
      await customer.addProductToCart(TEST_PRODUCTS.bikeLight);

      // Act: View cart contents
      const cart = await customer.viewCart();

      // Assert: Cart should contain added products
      expect(cart.isEmpty).toBe(false);
      expect(cart.itemCount).toBe(2);
      expect(cart.items.map(i => i.name)).toContain(TEST_PRODUCTS.backpack);
      expect(cart.items.map(i => i.name)).toContain(TEST_PRODUCTS.bikeLight);
    });

    test('should display product prices in cart', async ({ customer }) => {
      // Arrange: Login and add product
      await customer.loginAsStandardUser();
      await customer.addProductToCart(TEST_PRODUCTS.backpack);

      // Act: View cart
      const cart = await customer.viewCart();

      // Assert: Product should have a price
      expect(cart.items[0].price).toBeTruthy();
      expect(cart.items[0].price).toContain('$');
    });
  });

  test.describe('Remove from Cart', () => {
    test('should remove product from cart', async ({ customer }) => {
      // Arrange: Login and add product
      await customer.loginAsStandardUser();
      await customer.addProductToCart(TEST_PRODUCTS.backpack);
      expect(await customer.getCartItemCount()).toBe(1);

      // Act: Remove product
      await customer.removeProductFromCart(TEST_PRODUCTS.backpack);

      // Assert: Cart should be empty
      const cartCount = await customer.getCartItemCount();
      expect(cartCount).toBe(0);
    });

    test('should fail to remove product not in cart', async ({ customer }) => {
      // Arrange: Login (cart is empty)
      await customer.loginAsStandardUser();

      // Act & Assert: Removing non-existent product should fail
      await expect(
        customer.removeProductFromCart(TEST_PRODUCTS.backpack)
      ).rejects.toThrow('not in cart');
    });
  });

  test.describe('Clear Cart', () => {
    test('should clear all items from cart', async ({ customer }) => {
      // Arrange: Login and add multiple products
      await customer.loginAsStandardUser();
      await customer.addProductToCart(TEST_PRODUCTS.backpack);
      await customer.addProductToCart(TEST_PRODUCTS.bikeLight);
      await customer.addProductToCart(TEST_PRODUCTS.onesie);
      expect(await customer.getCartItemCount()).toBe(3);

      // Act: Clear the cart
      const removedCount = await customer.clearCart();

      // Assert: All items should be removed
      expect(removedCount).toBe(3);
      expect(await customer.getCartItemCount()).toBe(0);
    });

    test('should handle clearing empty cart', async ({ customer }) => {
      // Arrange: Login (cart is empty)
      await customer.loginAsStandardUser();

      // Act: Clear empty cart
      const removedCount = await customer.clearCart();

      // Assert: No items removed
      expect(removedCount).toBe(0);
    });
  });

  test.describe('Cart Badge', () => {
    test('should update cart badge when adding products', async ({ customer }) => {
      // Arrange: Login
      await customer.loginAsStandardUser();

      // Act & Assert: Badge should update with each addition
      expect(await customer.getCartItemCount()).toBe(0);

      await customer.addProductToCart(TEST_PRODUCTS.backpack);
      expect(await customer.getCartItemCount()).toBe(1);

      await customer.addProductToCart(TEST_PRODUCTS.bikeLight);
      expect(await customer.getCartItemCount()).toBe(2);
    });
  });
});
