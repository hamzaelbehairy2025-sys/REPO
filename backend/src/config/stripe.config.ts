import { registerAs } from '@nestjs/config';

export default registerAs('stripe', () => ({
  secretKey: process.env.STRIPE_SECRET_KEY,
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
  publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
  currency: 'usd',
  successUrl: `${process.env.FRONTEND_URL}/checkout/success`,
  cancelUrl: `${process.env.FRONTEND_URL}/checkout/cancel`,
}));
