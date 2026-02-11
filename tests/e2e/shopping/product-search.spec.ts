import { test, expect, authenticatedTest } from '../../../src/fixtures/dsl.fixture.js';

/**
 * Product Search & Browse Tests
 * 
 * Uses DSL keywords only - no implementation details.
 * Tests cover product discovery and catalog features.
 */

// Test data - product names from Swag Labs catalog
const TEST_PRODUCTS = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
  boltTShirt: 'Sauce Labs Bolt T-Shirt',
  fleeceJacket: 'Sauce Labs Fleece Jacket',
  onesie: 'Sauce Labs Onesie',
  allTheThingsTShirt: 'Test.allTheThings() T-Shirt (Red)',
} as const;

const EXPECTED_PRODUCT_COUNT = 6;

test.describe('Product Search & Browse', () => {
  test.describe('View Products', () => {
    test('should display all products after login', async ({ customer }) => {
      // Arrange: Login
      await customer.loginAsStandardUser();

      // Act: View all products
      const products = await customer.viewAllProducts();

      // Assert: Verify product count
      expect(products.length).toBe(EXPECTED_PRODUCT_COUNT);
    });

    test('should display product with name and price', async ({ customer }) => {
      // Arrange: Login
      await customer.loginAsStandardUser();

      // Act: Get specific product details
      const product = await customer.getProductDetails(TEST_PRODUCTS.backpack);

      // Assert: Verify product has expected properties
      expect(product).not.toBeNull();
      expect(product?.name).toContain('Backpack');
      expect(product?.price).toBeTruthy();
    });
  });

  test.describe('Search Products', () => {
    test('should find existing product by name', async ({ customer }) => {
      // Arrange: Login
      await customer.loginAsStandardUser();

      // Act: Search for a product
      const found = await customer.searchForProduct('Backpack');

      // Assert: Product should be found
      expect(found).toBe(true);
    });

    test('should find product by partial name', async ({ customer }) => {
      // Arrange: Login
      await customer.loginAsStandardUser();

      // Act: Search with partial name
      const found = await customer.searchForProduct('Bike');

      // Assert: Product should be found
      expect(found).toBe(true);
    });

    test('should not find non-existent product', async ({ customer }) => {
      // Arrange: Login
      await customer.loginAsStandardUser();

      // Act: Search for non-existent product
      const found = await customer.searchForProduct('NonExistent Product XYZ');

      // Assert: Product should not be found
      expect(found).toBe(false);
    });

    test('should return null for non-existent product details', async ({ customer }) => {
      // Arrange: Login
      await customer.loginAsStandardUser();

      // Act: Get details for non-existent product
      const product = await customer.getProductDetails('NonExistent Product');

      // Assert: Should return null
      expect(product).toBeNull();
    });
  });

  test.describe('Sort Products', () => {
    test('should sort products by name A-Z', async ({ customer }) => {
      // Arrange: Login
      await customer.loginAsStandardUser();

      // Act: Sort products alphabetically
      const sortedNames = await customer.sortProductsBy('az');

      // Assert: First product should be alphabetically first
      expect(sortedNames[0]).toBe(TEST_PRODUCTS.backpack);
    });

    test('should sort products by name Z-A', async ({ customer }) => {
      // Arrange: Login
      await customer.loginAsStandardUser();

      // Act: Sort products reverse alphabetically
      const sortedNames = await customer.sortProductsBy('za');

      // Assert: First product should be alphabetically last
      expect(sortedNames[0]).toBe(TEST_PRODUCTS.allTheThingsTShirt);
    });

    test('should sort products by price low to high', async ({ customer }) => {
      // Arrange: Login
      await customer.loginAsStandardUser();

      // Act: Sort by price ascending
      const sortedNames = await customer.sortProductsBy('lohi');

      // Assert: Onesie is the cheapest product ($7.99)
      expect(sortedNames[0]).toBe(TEST_PRODUCTS.onesie);
    });

    test('should sort products by price high to low', async ({ customer }) => {
      // Arrange: Login
      await customer.loginAsStandardUser();

      // Act: Sort by price descending
      const sortedNames = await customer.sortProductsBy('hilo');

      // Assert: Fleece Jacket is the most expensive ($49.99)
      expect(sortedNames[0]).toBe(TEST_PRODUCTS.fleeceJacket);
    });
  });
});

// Test with pre-authenticated fixture
authenticatedTest.describe('Product Browse (Pre-authenticated)', () => {
  authenticatedTest('should view products immediately when pre-authenticated', async ({ customer }) => {
    // No login needed - fixture handles it

    // Act: View products
    const products = await customer.viewAllProducts();

    // Assert: Products are visible
    expect(products.length).toBeGreaterThan(0);
  });
});
