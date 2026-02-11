import { Page } from '@playwright/test';
import { BaseActions, ActionResult } from './base.actions.js';
import { ShippingPage } from '../pages/checkout/shipping.page.js';
import { PaymentPage } from '../pages/checkout/payment.page.js';
import { ConfirmationPage } from '../pages/checkout/confirmation.page.js';
import { CartPage } from '../pages/shopping/cart.page.js';
import {
  ShippingAddress,
  CheckoutInfo,
  OrderConfirmation,
  DefaultShippingAddress,
} from '../types/test-data.types.js';

/**
 * Checkout Actions - coordinates the complete checkout flow.
 * Actions layer: orchestrates page objects without selectors.
 */
export class CheckoutActions extends BaseActions {
  private readonly cartPage: CartPage;
  private readonly shippingPage: ShippingPage;
  private readonly paymentPage: PaymentPage;
  private readonly confirmationPage: ConfirmationPage;

  constructor(page: Page) {
    super(page);
    this.cartPage = new CartPage(page);
    this.shippingPage = new ShippingPage(page);
    this.paymentPage = new PaymentPage(page);
    this.confirmationPage = new ConfirmationPage(page);
  }

  // ============================================================
  // Shipping Step
  // ============================================================

  /**
   * Fill shipping information
   * @param address - Shipping address details
   * @returns Action result
   */
  async fillShipping(address: ShippingAddress): Promise<ActionResult<void>> {
    this.log('Filling shipping information');

    return this.executeWithResult(async () => {
      // Verify we're on shipping page
      if (!this.shippingPage.isOnShippingPage()) {
        throw new Error('Not on shipping page');
      }

      await this.shippingPage.fillShippingForm(address);
    });
  }

  /**
   * Complete the shipping step (fill form and continue)
   * @param address - Shipping address details
   * @returns Action result
   */
  async completeShippingStep(address: ShippingAddress): Promise<ActionResult<void>> {
    this.log('Completing shipping step');

    return this.executeWithResult(async () => {
      // Verify we're on shipping page
      if (!this.shippingPage.isOnShippingPage()) {
        throw new Error('Not on shipping page');
      }

      await this.shippingPage.completeShippingStep(address);
      
      // Wait for navigation to payment page
      await this.waitForUrl(/checkout-step-two\.html/, 5000);

      // Verify navigation to payment page
      if (!this.paymentPage.isOnPaymentPage()) {
        // Check for error message
        const hasError = await this.shippingPage.isErrorDisplayed();
        if (hasError) {
          const errorMsg = await this.shippingPage.getErrorMessage();
          throw new Error(`Shipping validation failed: ${errorMsg}`);
        }
        throw new Error('Failed to navigate to payment page');
      }
    });
  }

  /**
   * Get current shipping form values
   * @returns Current form values
   */
  async getShippingFormValues(): Promise<ShippingAddress> {
    return {
      firstName: await this.shippingPage.getFirstNameValue(),
      lastName: await this.shippingPage.getLastNameValue(),
      postalCode: await this.shippingPage.getPostalCodeValue(),
    };
  }

  // ============================================================
  // Payment/Overview Step
  // ============================================================

  /**
   * Get order summary from payment page
   * @returns Order summary details
   */
  async getOrderSummary(): Promise<OrderSummary> {
    this.log('Getting order summary');

    // Verify we're on payment page
    if (!this.paymentPage.isOnPaymentPage()) {
      throw new Error('Not on payment/overview page');
    }

    const productNames = await this.paymentPage.getAllProductNames();
    const productPrices = await this.paymentPage.getAllProductPrices();
    const subtotal = await this.paymentPage.getSubtotalAmount();
    const tax = await this.paymentPage.getTaxAmount();
    const total = await this.paymentPage.getTotalAmount();
    const paymentInfo = await this.paymentPage.getPaymentInfo();
    const shippingInfo = await this.paymentPage.getShippingInfo();

    return {
      items: productNames.map((name, index) => ({
        name,
        price: productPrices[index] || '',
      })),
      itemCount: productNames.length,
      subtotal,
      tax,
      total,
      paymentInfo,
      shippingInfo,
    };
  }

  /**
   * Complete the payment step (click finish)
   * @returns Action result
   */
  async completePaymentStep(): Promise<ActionResult<void>> {
    this.log('Completing payment step');

    return this.executeWithResult(async () => {
      // Verify we're on payment page
      if (!this.paymentPage.isOnPaymentPage()) {
        throw new Error('Not on payment/overview page');
      }

      await this.paymentPage.completePaymentStep();
      
      // Wait for navigation to confirmation page
      await this.waitForUrl(/checkout-complete\.html/, 5000);

      // Verify navigation to confirmation page
      if (!this.confirmationPage.isOnConfirmationPage()) {
        throw new Error('Failed to navigate to confirmation page');
      }
    });
  }

  /**
   * Cancel the order from payment page
   * @returns Action result
   */
  async cancelOrder(): Promise<ActionResult<void>> {
    this.log('Cancelling order');

    return this.executeWithResult(async () => {
      if (!this.paymentPage.isOnPaymentPage()) {
        throw new Error('Not on payment/overview page');
      }

      await this.paymentPage.clickCancel();
      
      // Wait for navigation back to inventory
      await this.waitForUrl(/inventory\.html/, 5000);
    });
  }

  // ============================================================
  // Confirmation Step
  // ============================================================

  /**
   * Get order confirmation details
   * @returns Order confirmation information
   */
  async getOrderConfirmation(): Promise<OrderConfirmation> {
    this.log('Getting order confirmation');

    // Verify we're on confirmation page
    if (!this.confirmationPage.isOnConfirmationPage()) {
      return {
        isComplete: false,
      };
    }

    const isComplete = await this.confirmationPage.isOrderComplete();
    const confirmationMessage = await this.confirmationPage.getConfirmationHeader();

    return {
      isComplete,
      confirmationMessage,
    };
  }

  /**
   * Return to products from confirmation page
   * @returns Action result
   */
  async returnToProducts(): Promise<ActionResult<void>> {
    this.log('Returning to products');

    return this.executeWithResult(async () => {
      if (!this.confirmationPage.isOnConfirmationPage()) {
        throw new Error('Not on confirmation page');
      }

      await this.confirmationPage.clickBackHome();
      
      // Wait for navigation back to inventory
      await this.waitForUrl(/inventory\.html/, 5000);
    });
  }

  // ============================================================
  // Complete Checkout Flow
  // ============================================================

  /**
   * Complete the entire checkout process
   * @param checkoutInfo - Shipping and optional payment info
   * @returns Complete checkout result
   */
  async completeCheckout(checkoutInfo: CheckoutInfo): Promise<ActionResult<CheckoutResult>> {
    this.log('Starting complete checkout flow');

    return this.executeWithResult(async () => {
      // Step 1: Complete shipping
      const shippingResult = await this.completeShippingStep(checkoutInfo.shipping);
      if (!shippingResult.success) {
        throw new Error(shippingResult.error || 'Shipping step failed');
      }

      // Step 2: Get order summary before completing
      const orderSummary = await this.getOrderSummary();

      // Step 3: Complete payment
      const paymentResult = await this.completePaymentStep();
      if (!paymentResult.success) {
        throw new Error(paymentResult.error || 'Payment step failed');
      }

      // Step 4: Get confirmation
      const confirmation = await this.getOrderConfirmation();

      return {
        success: confirmation.isComplete,
        orderSummary,
        confirmation,
      };
    });
  }

  /**
   * Complete checkout with default shipping address
   * @returns Checkout result
   */
  async completeCheckoutWithDefaults(): Promise<ActionResult<CheckoutResult>> {
    return this.completeCheckout({
      shipping: DefaultShippingAddress,
    });
  }

  /**
   * Complete checkout from cart (includes proceeding to checkout)
   * @param checkoutInfo - Shipping and optional payment info
   * @returns Complete checkout result
   */
  async checkoutFromCart(checkoutInfo: CheckoutInfo): Promise<ActionResult<CheckoutResult>> {
    this.log('Starting checkout from cart');

    return this.executeWithResult(async () => {
      // Verify cart is not empty
      if (this.cartPage.isOnCartPage()) {
        const isEmpty = await this.cartPage.isCartEmpty();
        if (isEmpty) {
          throw new Error('Cannot checkout with empty cart');
        }
      }

      // Proceed to checkout
      await this.cartPage.proceedToCheckout();
      await this.waitForNavigation();

      // Complete the checkout flow
      const result = await this.completeCheckout(checkoutInfo);
      if (!result.success) {
        throw new Error(result.error || 'Checkout failed');
      }

      return result.data!;
    });
  }

  // ============================================================
  // State Checks
  // ============================================================

  /**
   * Get current checkout step
   * @returns Current step in checkout flow
   */
  getCheckoutStep(): CheckoutStep {
    if (this.cartPage.isOnCartPage()) return 'cart';
    if (this.shippingPage.isOnShippingPage()) return 'shipping';
    if (this.paymentPage.isOnPaymentPage()) return 'payment';
    if (this.confirmationPage.isOnConfirmationPage()) return 'confirmation';
    return 'unknown';
  }

  /**
   * Check if checkout is complete
   * @returns True if on confirmation page with success
   */
  async isCheckoutComplete(): Promise<boolean> {
    if (!this.confirmationPage.isOnConfirmationPage()) {
      return false;
    }
    return this.confirmationPage.isOrderComplete();
  }

  /**
   * Verify order total matches expected
   * @param expectedTotal - Expected total amount
   * @returns True if totals match
   */
  async verifyOrderTotal(expectedTotal: number): Promise<boolean> {
    if (!this.paymentPage.isOnPaymentPage()) {
      return false;
    }
    const actualTotal = await this.paymentPage.getTotalAmount();
    return Math.abs(actualTotal - expectedTotal) < 0.01; // Allow small floating point difference
  }
}

// ============================================================
// Types
// ============================================================

/**
 * Order summary from payment page
 */
export interface OrderSummary {
  items: Array<{ name: string; price: string }>;
  itemCount: number;
  subtotal: number;
  tax: number;
  total: number;
  paymentInfo: string;
  shippingInfo: string;
}

/**
 * Complete checkout result
 */
export interface CheckoutResult {
  success: boolean;
  orderSummary: OrderSummary;
  confirmation: OrderConfirmation;
}

/**
 * Checkout steps
 */
export type CheckoutStep = 'cart' | 'shipping' | 'payment' | 'confirmation' | 'unknown';
