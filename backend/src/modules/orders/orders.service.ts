import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus, PaymentStatus } from './order.entity';
import { OrderItem } from './order-item.entity';
import { ProductsService } from '../products/products.service';
import { v4 as uuidv4 } from 'uuid';

export interface CartItem {
  productId: string;
  quantity: number;
}

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    private readonly productsService: ProductsService,
  ) {}

  async createFromCart(userId: string, cartItems: CartItem[]): Promise<Order> {
    if (!cartItems?.length) throw new BadRequestException('Cart is empty');

    let subtotal = 0;
    const items: Partial<OrderItem>[] = [];

    for (const cartItem of cartItems) {
      const product = await this.productsService.findOne(cartItem.productId);
      const price = product.effectivePrice;
      const total = price * cartItem.quantity;
      subtotal += total;

      items.push({
        productId: product.id,
        price,
        quantity: cartItem.quantity,
        total,
        productSnapshot: {
          title: product.title,
          type: product.type,
          image: product.primaryImage,
        },
        maxDownloads: 5,
      });
    }

    const orderNumber = `MC-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

    const order = this.orderRepository.create({
      orderNumber,
      userId,
      subtotal,
      total: subtotal,
      status: OrderStatus.PENDING,
      paymentStatus: PaymentStatus.UNPAID,
      items: items as OrderItem[],
    });

    return this.orderRepository.save(order);
  }

  async findUserOrders(userId: string, page = 1, limit = 10) {
    const [items, total] = await this.orderRepository.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string, userId?: string): Promise<Order> {
    const where: any = { id };
    if (userId) where.userId = userId;
    const order = await this.orderRepository.findOne({ where });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async findByStripeSession(sessionId: string): Promise<Order | null> {
    return this.orderRepository.findOne({ where: { stripeSessionId: sessionId } });
  }

  async markPaid(orderId: string, paymentIntentId: string): Promise<Order> {
    const order = await this.findOne(orderId);
    order.paymentStatus = PaymentStatus.PAID;
    order.status = OrderStatus.COMPLETED;
    order.stripePaymentIntentId = paymentIntentId;
    order.paidAt = new Date();
    order.completedAt = new Date();

    // Generate download URLs for each item
    for (const item of order.items) {
      item.downloadExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
    }

    // Update product sales count
    for (const item of order.items) {
      await this.productsService['productRepository'].increment(
        { id: item.productId },
        'salesCount',
        item.quantity,
      );
    }

    return this.orderRepository.save(order);
  }

  async updateStripeSession(orderId: string, sessionId: string): Promise<void> {
    await this.orderRepository.update(orderId, { stripeSessionId: sessionId });
  }

  async cancel(orderId: string, userId: string): Promise<Order> {
    const order = await this.findOne(orderId, userId);
    if (order.status === OrderStatus.COMPLETED) {
      throw new BadRequestException('Cannot cancel a completed order');
    }
    order.status = OrderStatus.CANCELLED;
    order.cancelledAt = new Date();
    return this.orderRepository.save(order);
  }

  async findAll(query: { page?: number; limit?: number; status?: OrderStatus }) {
    const { page = 1, limit = 20, status } = query;
    const where: any = {};
    if (status) where.status = status;

    const [items, total] = await this.orderRepository.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getStats() {
    const total = await this.orderRepository.count();
    const completed = await this.orderRepository.count({ where: { status: OrderStatus.COMPLETED } });
    const pending = await this.orderRepository.count({ where: { status: OrderStatus.PENDING } });
    const revenue = await this.orderRepository
      .createQueryBuilder('o')
      .select('SUM(o.total)', 'total')
      .where('o.paymentStatus = :status', { status: PaymentStatus.PAID })
      .getRawOne();
    const recentOrders = await this.orderRepository.find({
      order: { createdAt: 'DESC' },
      take: 10,
    });
    return { total, completed, pending, revenue: revenue.total || 0, recentOrders };
  }
}
