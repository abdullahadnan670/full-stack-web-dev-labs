import { BadRequestException, Injectable } from '@nestjs/common';

export interface Order {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  shippingAddress: string;
  paymentMethod: string;
  items: { id: number; name: string; price: number; qty: number }[];
  total: number;
  createdAt: string;
}

@Injectable()
export class OrdersService {
  private orders: Order[] = [];

  create(body: Omit<Order, 'id' | 'createdAt'>) {
    if (!body.items || body.items.length === 0) {
      throw new BadRequestException('Cart cannot be empty');
    }

    const newOrder: Order = {
      id: this.orders.length + 1,
      ...body,
      createdAt: new Date().toISOString(),
    };
    this.orders.push(newOrder);

    return {
      message: 'Order placed successfully!',
      order: newOrder,
    };
  }

  findAll(): Order[] {
    return this.orders;
  }
}