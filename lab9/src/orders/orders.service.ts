import { Injectable } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';

export interface Order {
  id: number;
  userId: number;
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

  create(dto: CreateOrderDto, userId: number) {
    const newOrder: Order = {
      id: this.orders.length + 1,
      userId,
      firstName: dto.firstName.trim(),
      lastName: dto.lastName.trim(),
      email: dto.email.trim().toLowerCase(),
      shippingAddress: dto.shippingAddress.trim(),
      paymentMethod: dto.paymentMethod,
      items: dto.items,
      total: dto.total,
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
