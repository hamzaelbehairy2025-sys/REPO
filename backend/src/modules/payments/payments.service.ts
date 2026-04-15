import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { OrdersService, CartItem } from '../orders/orders.service';

@Injectable()
export class PaymentsService {
  private readonly stripe: Stripe;
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly ordersService: OrdersService,
  ) {
    this.stripe = new Stripe(this.configService.get('STRIPE_SECRET_KEY'), {
      apiVersion: '2023-10-16',
    });
  }

  async createCheckoutSession(
    userId: string,
    cartItems: CartItem[],
    userEmail: string,
  ): Promise<{ sessionId: string; url: string; orderId: string }> {
    // 1. Create order in DB first
    const order = await this.ordersService.createFromCart(userId, cartItems);

    // 2. Build Stripe line items from order
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = order.items.map((item) => ({
      price_data: {
        currency: this.configService.get('STRIPE_CURRENCY', 'usd'),
        product_data: {
          name: item.productSnapshot?.title || item.product?.title || 'Minecraft Server Setup',
          images: item.productSnapshot?.image ? [item.productSnapshot.image] : [],
          metadata: { productId: item.productId },
        },
        unit_amount: Math.round(item.price * 100), // Stripe uses cents
      },
      quantity: item.quantity,
    }));

    // 3. Create Stripe Checkout Session
    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      customer_email: userEmail,
      success_url: `${this.configService.get('FRONTEND_URL')}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${this.configService.get('FRONTEND_URL')}/checkout/cancel?order_id=${order.id}`,
      metadata: {
        orderId: order.id,
        userId,
      },
      payment_intent_data: {
        metadata: { orderId: order.id, userId },
      },
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60, // 30 min expiry
    });

    // 4. Link session to order
    await this.ordersService.updateStripeSession(order.id, session.id);

    return {
      sessionId: session.id,
      url: session.url,
      orderId: order.id,
    };
  }

  async handleWebhook(rawBody: Buffer, signature: string): Promise<void> {
    let event: Stripe.Event;

    try {
      event = this.stripe.webhooks.constructEvent(
        rawBody,
        signature,
        this.configService.get('STRIPE_WEBHOOK_SECRET'),
      );
    } catch (err) {
      this.logger.error(`Webhook signature verification failed: ${err.message}`);
      throw new BadRequestException(`Webhook error: ${err.message}`);
    }

    this.logger.log(`Stripe webhook received: ${event.type}`);

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.payment_status === 'paid') {
          const orderId = session.metadata?.orderId;
          const paymentIntentId = session.payment_intent as string;
          if (orderId) {
            await this.ordersService.markPaid(orderId, paymentIntentId);
            this.logger.log(`Order ${orderId} marked as paid`);
          }
        }
        break;
      }

      case 'payment_intent.payment_failed': {
        const intent = event.data.object as Stripe.PaymentIntent;
        this.logger.warn(`Payment failed for intent: ${intent.id}`);
        break;
      }

      case 'charge.dispute.created': {
        const dispute = event.data.object as Stripe.Dispute;
        this.logger.warn(`Dispute created: ${dispute.id}`);
        break;
      }

      default:
        this.logger.log(`Unhandled webhook event: ${event.type}`);
    }
  }

  async getCheckoutSession(sessionId: string): Promise<Stripe.Checkout.Session> {
    return this.stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['line_items', 'payment_intent'],
    });
  }

  async createRefund(paymentIntentId: string, amount?: number): Promise<Stripe.Refund> {
    const params: Stripe.RefundCreateParams = { payment_intent: paymentIntentId };
    if (amount) params.amount = Math.round(amount * 100);
    return this.stripe.refunds.create(params);
  }

  getPublishableKey(): string {
    return this.configService.get('STRIPE_PUBLISHABLE_KEY');
  }
}
