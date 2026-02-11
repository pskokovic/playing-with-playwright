/**
 * Test data types for checkout and forms
 */

/**
 * Shipping address for checkout
 */
export interface ShippingAddress {
  firstName: string;
  lastName: string;
  postalCode: string;
}

/**
 * Payment information (Swag Labs doesn't require actual payment)
 */
export interface PaymentInfo {
  cardNumber?: string;
  expiryDate?: string;
  cvv?: string;
}

/**
 * Complete checkout information
 */
export interface CheckoutInfo {
  shipping: ShippingAddress;
  payment?: PaymentInfo;
}

/**
 * Order confirmation details
 */
export interface OrderConfirmation {
  isComplete: boolean;
  confirmationMessage?: string;
  orderId?: string;
}

/**
 * Default test shipping address
 */
export const DefaultShippingAddress: ShippingAddress = {
  firstName: 'Test',
  lastName: 'User',
  postalCode: '12345',
};

/**
 * Test data factory for generating checkout data
 */
export const TestDataFactory = {
  createShippingAddress: (overrides?: Partial<ShippingAddress>): ShippingAddress => ({
    ...DefaultShippingAddress,
    ...overrides,
  }),

  createCheckoutInfo: (overrides?: Partial<CheckoutInfo>): CheckoutInfo => ({
    shipping: DefaultShippingAddress,
    ...overrides,
  }),
};
