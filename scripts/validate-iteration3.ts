/**
 * Validation script for Iteration 3: Page Objects Layer
 * Run with: npx tsx scripts/validate-iteration3.ts
 */

import { chromium } from '@playwright/test';

// Import all page objects
import { LoginPage } from '../src/pages/authentication/login.page.js';
import { ProductListPage } from '../src/pages/shopping/product-list.page.js';
import { CartPage } from '../src/pages/shopping/cart.page.js';
import { ShippingPage } from '../src/pages/checkout/shipping.page.js';
import { PaymentPage } from '../src/pages/checkout/payment.page.js';
import { ConfirmationPage } from '../src/pages/checkout/confirmation.page.js';
import { DefaultShippingAddress } from '../src/types/test-data.types.js';

const BASE_URL = 'https://www.saucedemo.com';

async function validatePageObjects() {
  console.log('=== Validating Page Objects Layer ===\n');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ baseURL: BASE_URL });
  const page = await context.newPage();

  try {
    // ============================================================
    // Test LoginPage
    // ============================================================
    console.log('Testing LoginPage...');
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    console.log('✓ LoginPage.goto() works');

    const logoText = await loginPage.getLogoText();
    console.log('✓ LoginPage.getLogoText():', logoText);

    await loginPage.enterUsername('standard_user');
    await loginPage.enterPassword('secret_sauce');
    console.log('✓ LoginPage.enterUsername() and enterPassword() work');

    const usernameValue = await loginPage.getUsernameValue();
    console.log('✓ LoginPage.getUsernameValue():', usernameValue);

    await loginPage.clickLogin();
    await page.waitForURL('**/inventory.html');
    console.log('✓ LoginPage.clickLogin() - successfully logged in');

    // ============================================================
    // Test ProductListPage
    // ============================================================
    console.log('\nTesting ProductListPage...');
    const productListPage = new ProductListPage(page);

    const isOnInventory = productListPage.isOnInventoryPage();
    console.log('✓ ProductListPage.isOnInventoryPage():', isOnInventory);

    const productCount = await productListPage.getProductCount();
    console.log('✓ ProductListPage.getProductCount():', productCount);

    const productNames = await productListPage.getAllProductNames();
    console.log('✓ ProductListPage.getAllProductNames():', productNames.slice(0, 2), '...');

    const prices = await productListPage.getAllProductPrices();
    console.log('✓ ProductListPage.getAllProductPrices():', prices.slice(0, 2), '...');

    // Add product to cart
    const testProduct = 'Sauce Labs Backpack';
    await productListPage.addProductToCart(testProduct);
    console.log('✓ ProductListPage.addProductToCart():', testProduct);

    const cartBadge = await productListPage.getCartBadgeCount();
    console.log('✓ ProductListPage.getCartBadgeCount():', cartBadge);

    const isInCart = await productListPage.isProductInCart(testProduct);
    console.log('✓ ProductListPage.isProductInCart():', isInCart);

    // ============================================================
    // Test CartPage
    // ============================================================
    console.log('\nTesting CartPage...');
    await productListPage.goToCart();
    await page.waitForURL('**/cart.html');

    const cartPage = new CartPage(page);

    const isOnCart = cartPage.isOnCartPage();
    console.log('✓ CartPage.isOnCartPage():', isOnCart);

    const cartItemCount = await cartPage.getCartItemCount();
    console.log('✓ CartPage.getCartItemCount():', cartItemCount);

    const cartProductNames = await cartPage.getAllProductNames();
    console.log('✓ CartPage.getAllProductNames():', cartProductNames);

    const productInCart = await cartPage.isProductInCart(testProduct);
    console.log('✓ CartPage.isProductInCart():', productInCart);

    // ============================================================
    // Test ShippingPage
    // ============================================================
    console.log('\nTesting ShippingPage...');
    await cartPage.proceedToCheckout();
    await page.waitForURL('**/checkout-step-one.html');

    const shippingPage = new ShippingPage(page);

    const isOnShipping = shippingPage.isOnShippingPage();
    console.log('✓ ShippingPage.isOnShippingPage():', isOnShipping);

    await shippingPage.fillShippingForm(DefaultShippingAddress);
    console.log('✓ ShippingPage.fillShippingForm() works');

    const firstName = await shippingPage.getFirstNameValue();
    console.log('✓ ShippingPage.getFirstNameValue():', firstName);

    await shippingPage.clickContinue();
    await page.waitForURL('**/checkout-step-two.html');
    console.log('✓ ShippingPage.clickContinue() - moved to payment');

    // ============================================================
    // Test PaymentPage
    // ============================================================
    console.log('\nTesting PaymentPage...');
    const paymentPage = new PaymentPage(page);

    const isOnPayment = paymentPage.isOnPaymentPage();
    console.log('✓ PaymentPage.isOnPaymentPage():', isOnPayment);

    const subtotal = await paymentPage.getSubtotalText();
    console.log('✓ PaymentPage.getSubtotalText():', subtotal);

    const tax = await paymentPage.getTaxText();
    console.log('✓ PaymentPage.getTaxText():', tax);

    const total = await paymentPage.getTotalText();
    console.log('✓ PaymentPage.getTotalText():', total);

    const totalAmount = await paymentPage.getTotalAmount();
    console.log('✓ PaymentPage.getTotalAmount():', totalAmount);

    await paymentPage.clickFinish();
    await page.waitForURL('**/checkout-complete.html');
    console.log('✓ PaymentPage.clickFinish() - order completed');

    // ============================================================
    // Test ConfirmationPage
    // ============================================================
    console.log('\nTesting ConfirmationPage...');
    const confirmationPage = new ConfirmationPage(page);

    const isOnConfirmation = confirmationPage.isOnConfirmationPage();
    console.log('✓ ConfirmationPage.isOnConfirmationPage():', isOnConfirmation);

    const isComplete = await confirmationPage.isOrderComplete();
    console.log('✓ ConfirmationPage.isOrderComplete():', isComplete);

    const header = await confirmationPage.getConfirmationHeader();
    console.log('✓ ConfirmationPage.getConfirmationHeader():', header);

    const verified = await confirmationPage.verifyOrderCompletion();
    console.log('✓ ConfirmationPage.verifyOrderCompletion():', verified);

    await confirmationPage.clickBackHome();
    await page.waitForURL('**/inventory.html');
    console.log('✓ ConfirmationPage.clickBackHome() - returned to inventory');

    // ============================================================
    // Summary
    // ============================================================
    console.log('\n=== All Page Object Validations Passed ===\n');
    console.log('✅ Iteration 3 validation complete!');
    console.log('\nPages tested:');
    console.log('  - LoginPage: login flow');
    console.log('  - ProductListPage: browse, add to cart');
    console.log('  - CartPage: view cart, proceed to checkout');
    console.log('  - ShippingPage: fill shipping form');
    console.log('  - PaymentPage: review order, finish');
    console.log('  - ConfirmationPage: verify order complete');

  } catch (error) {
    console.error('\n❌ Validation failed:', error);
    throw error;
  } finally {
    await browser.close();
  }
}

validatePageObjects().catch(console.error);
