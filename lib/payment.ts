export type PaymentRequest = {
  orderId: string;
  orderNumber: string;
  amountMinor: number;
  currency: string;
  customerEmail: string;
  returnUrl: string;
};

export type PaymentResult = { redirectUrl: string; providerReference: string };

/**
 * Payment is deliberately fail-closed. Implement a provider adapter that verifies
 * signed webhooks before changing an order to PAID. Never trust browser callbacks.
 */
export async function createProviderPayment(_input: PaymentRequest): Promise<PaymentResult> {
  const provider = process.env.PAYMENT_PROVIDER || 'disabled';
  if (provider === 'disabled' || !process.env.PAYMENT_API_URL || !process.env.PAYMENT_API_KEY) {
    throw new Error('Payments are not configured. Contact the server team; no charge has been made.');
  }
  throw new Error(`Payment provider adapter "${provider}" is not implemented. No charge has been made.`);
}
