import { test, expect } from '../../../src/fixtures/dsl.fixture.js';
import { TestCredentials } from '../../../src/types/credentials.types.js';

/**
 * Authentication Tests - Login Scenarios
 * 
 * Uses DSL keywords only - no implementation details.
 * Logout is handled automatically by fixture teardown.
 * 
 * Note: Fixture automatically logs out after each test if user is authenticated.
 */

test.describe('Authentication', () => {
  test('should login successfully as standard user', async ({ customer }) => {
    // Act: Login using DSL keyword
    await customer.loginAsStandardUser();

    // Assert: Verify login was successful
    expect(customer.isAuthenticated).toBe(true);
    expect(customer.currentUsername).toBe('standard_user');
    expect(customer.verifyIsLoggedIn()).toBe(true);
    
    // Teardown: Automatic logout via fixture
  });

  test('should reject invalid credentials', async ({ customer }) => {
    // Arrange: Invalid credentials
    const invalidCredentials = {
      username: 'invalid_user',
      password: 'wrong_password',
    };

    // Act & Assert: Login should throw an error
    await expect(customer.login(invalidCredentials)).rejects.toThrow('Login failed');

    // Verify: User remains unauthenticated
    expect(customer.isAuthenticated).toBe(false);
    expect(customer.verifyIsOnLoginPage()).toBe(true);
  });

  test('should reject locked out user', async ({ customer }) => {
    // Arrange: Locked out credentials (specific SUT behavior)
    const lockedOutCredentials = TestCredentials.locked_out_user;

    // Act & Assert: Login should fail
    await expect(customer.login(lockedOutCredentials)).rejects.toThrow('Login failed');

    // Verify: User is not authenticated
    expect(customer.isAuthenticated).toBe(false);
  });
});
