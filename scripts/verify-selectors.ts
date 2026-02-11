/**
 * Selector Verification Script
 * Verifies all page object selectors match actual DOM elements on Swag Labs
 */

import { chromium, Page } from '@playwright/test';

const BASE_URL = 'https://www.saucedemo.com';

interface SelectorCheck {
  name: string;
  selector: string;
  found: boolean;
  count: number;
}

async function checkSelectors(page: Page, selectors: Record<string, string>): Promise<SelectorCheck[]> {
  const results: SelectorCheck[] = [];
  
  for (const [name, selector] of Object.entries(selectors)) {
    const count = await page.locator(selector).count();
    results.push({
      name,
      selector,
      found: count > 0,
      count,
    });
  }
  
  return results;
}

function printResults(pageName: string, results: SelectorCheck[]) {
  console.log(`\n=== ${pageName} ===`);
  let allPassed = true;
  
  for (const r of results) {
    const status = r.found ? '✓' : '✗';
    const countInfo = r.found ? `(${r.count} found)` : '(NOT FOUND)';
    console.log(`  ${status} ${r.name}: ${r.selector} ${countInfo}`);
    if (!r.found) allPassed = false;
  }
  
  return allPassed;
}

async function verifySelectors() {
  console.log('=== Verifying All Page Object Selectors ===\n');
  
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ baseURL: BASE_URL });
  const page = await context.newPage();
  
  let allPagesPass = true;

  try {
    // ============================================================
    // LOGIN PAGE
    // ============================================================
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const loginSelectors = {
      usernameInput: '[data-test="username"]',
      passwordInput: '[data-test="password"]',
      loginButton: '[data-test="login-button"]',
      logo: '.login_logo',
    };
    
    const loginResults = await checkSelectors(page, loginSelectors);
    if (!printResults('Login Page (/)', loginResults)) allPagesPass = false;

    // Test error message (need to trigger it first)
    await page.locator('[data-test="login-button"]').click();
    await page.waitForSelector('[data-test="error"]', { timeout: 3000 }).catch(() => {});
    
    const loginErrorSelectors = {
      errorMessage: '[data-test="error"]',
      errorButton: '.error-button',
    };
    
    const loginErrorResults = await checkSelectors(page, loginErrorSelectors);
    if (!printResults('Login Page - Error State', loginErrorResults)) allPagesPass = false;

    // ============================================================
    // LOGIN AND GO TO INVENTORY
    // ============================================================
    await page.goto('/');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    await page.waitForURL('**/inventory.html');

    // ============================================================
    // PRODUCT LIST PAGE
    // ============================================================
    const productListSelectors = {
      appLogo: '.app_logo',
      menuButton: '#react-burger-menu-btn',
      cartLink: '.shopping_cart_link',
      sortDropdown: '[data-test="product-sort-container"]',
      inventoryContainer: '#inventory_container',
      inventoryItem: '.inventory_item',
      itemName: '.inventory_item_name',
      itemDescription: '.inventory_item_desc',
      itemPrice: '.inventory_item_price',
      itemImage: '.inventory_item_img',
      addToCartButton: '[data-test^="add-to-cart"]',
    };
    
    const productResults = await checkSelectors(page, productListSelectors);
    if (!printResults('Product List Page (/inventory.html)', productResults)) allPagesPass = false;

    // Test menu selectors
    await page.locator('#react-burger-menu-btn').click();
    await page.waitForSelector('.bm-menu-wrap[aria-hidden="false"]', { timeout: 3000 });
    
    const menuSelectors = {
      menuWrap: '.bm-menu-wrap',
      logoutLink: '#logout_sidebar_link',
      allItemsLink: '#inventory_sidebar_link',
      aboutLink: '#about_sidebar_link',
      resetLink: '#reset_sidebar_link',
      closeMenuButton: '#react-burger-cross-btn',
    };
    
    const menuResults = await checkSelectors(page, menuSelectors);
    if (!printResults('Product List Page - Menu', menuResults)) allPagesPass = false;
    
    await page.locator('#react-burger-cross-btn').click();
    await page.waitForTimeout(500);

    // Add item to cart and check Remove button + badge
    await page.locator('[data-test^="add-to-cart"]').first().click();
    
    const cartStateSelectors = {
      cartBadge: '.shopping_cart_badge',
      removeButton: '[data-test^="remove"]',
    };
    
    const cartStateResults = await checkSelectors(page, cartStateSelectors);
    if (!printResults('Product List Page - Cart State', cartStateResults)) allPagesPass = false;

    // ============================================================
    // CART PAGE
    // ============================================================
    await page.locator('.shopping_cart_link').click();
    await page.waitForURL('**/cart.html');
    
    const cartSelectors = {
      cartTitle: '.title',
      cartList: '.cart_list',
      cartItem: '.cart_item',
      itemName: '.inventory_item_name',
      itemPrice: '.inventory_item_price',
      itemQuantity: '.cart_quantity',
      removeButton: '[data-test^="remove"]',
      continueShoppingButton: '[data-test="continue-shopping"]',
      checkoutButton: '[data-test="checkout"]',
    };
    
    const cartResults = await checkSelectors(page, cartSelectors);
    if (!printResults('Cart Page (/cart.html)', cartResults)) allPagesPass = false;

    // ============================================================
    // SHIPPING PAGE (Checkout Step One)
    // ============================================================
    await page.locator('[data-test="checkout"]').click();
    await page.waitForURL('**/checkout-step-one.html');
    
    const shippingSelectors = {
      pageTitle: '.title',
      firstNameInput: '[data-test="firstName"]',
      lastNameInput: '[data-test="lastName"]',
      postalCodeInput: '[data-test="postalCode"]',
      cancelButton: '[data-test="cancel"]',
      continueButton: '[data-test="continue"]',
    };
    
    const shippingResults = await checkSelectors(page, shippingSelectors);
    if (!printResults('Shipping Page (/checkout-step-one.html)', shippingResults)) allPagesPass = false;

    // Test error state
    await page.locator('[data-test="continue"]').click();
    await page.waitForSelector('[data-test="error"]', { timeout: 3000 }).catch(() => {});
    
    const shippingErrorSelectors = {
      errorMessage: '[data-test="error"]',
      errorButton: '.error-button',
    };
    
    const shippingErrorResults = await checkSelectors(page, shippingErrorSelectors);
    if (!printResults('Shipping Page - Error State', shippingErrorResults)) allPagesPass = false;

    // ============================================================
    // PAYMENT PAGE (Checkout Step Two)
    // ============================================================
    await page.locator('[data-test="firstName"]').fill('Test');
    await page.locator('[data-test="lastName"]').fill('User');
    await page.locator('[data-test="postalCode"]').fill('12345');
    await page.locator('[data-test="continue"]').click();
    await page.waitForURL('**/checkout-step-two.html');
    
    const paymentSelectors = {
      pageTitle: '.title',
      cartList: '.cart_list',
      cartItem: '.cart_item',
      itemName: '.inventory_item_name',
      itemPrice: '.inventory_item_price',
      summaryInfo: '.summary_info',
      paymentInfoLabel: '[data-test="payment-info-label"]',
      paymentInfoValue: '[data-test="payment-info-value"]',
      shippingInfoLabel: '[data-test="shipping-info-label"]',
      shippingInfoValue: '[data-test="shipping-info-value"]',
      subtotalLabel: '.summary_subtotal_label',
      taxLabel: '.summary_tax_label',
      totalLabel: '.summary_total_label',
      cancelButton: '[data-test="cancel"]',
      finishButton: '[data-test="finish"]',
    };
    
    const paymentResults = await checkSelectors(page, paymentSelectors);
    if (!printResults('Payment Page (/checkout-step-two.html)', paymentResults)) allPagesPass = false;

    // ============================================================
    // CONFIRMATION PAGE (Checkout Complete)
    // ============================================================
    await page.locator('[data-test="finish"]').click();
    await page.waitForURL('**/checkout-complete.html');
    
    const confirmationSelectors = {
      pageTitle: '.title',
      completeHeader: '.complete-header',
      completeText: '.complete-text',
      ponyExpressImage: '.pony_express',
      backHomeButton: '[data-test="back-to-products"]',
    };
    
    const confirmationResults = await checkSelectors(page, confirmationSelectors);
    if (!printResults('Confirmation Page (/checkout-complete.html)', confirmationResults)) allPagesPass = false;

    // ============================================================
    // SUMMARY
    // ============================================================
    console.log('\n' + '='.repeat(50));
    if (allPagesPass) {
      console.log('✅ ALL SELECTORS VERIFIED SUCCESSFULLY!');
    } else {
      console.log('❌ SOME SELECTORS FAILED - Check output above');
    }
    console.log('='.repeat(50));

  } catch (error) {
    console.error('\n❌ Verification failed:', error);
    throw error;
  } finally {
    await browser.close();
  }
}

verifySelectors().catch(console.error);
