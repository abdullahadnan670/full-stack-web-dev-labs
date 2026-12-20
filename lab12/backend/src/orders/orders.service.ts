import { Injectable } from '@nestjs/common';
import { StoreStorageService } from '../database/store-storage.service';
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
  constructor(private readonly storage: StoreStorageService) {}

  async create(dto: CreateOrderDto, userId: number) {
    const orders = await this.storage.read<Order[]>('orders', []);
    const newOrder: Order = {
      id:
        orders.reduce((highestId, order) => Math.max(highestId, order.id), 0) + 1,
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
    await this.storage.write('orders', [...orders, newOrder]);

    return {
      message: 'Order placed successfully!',
      order: newOrder,
    };
  }

  findAll(): Promise<Order[]> {
    return this.storage.read('orders', []);
  }
}
