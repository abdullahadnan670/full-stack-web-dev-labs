import { Injectable, NotFoundException } from '@nestjs/common';
import { StoreStorageService } from '../database/store-storage.service';

export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  rating: number;
}

@Injectable()
export class ProductsService {
  private readonly initialProducts: Product[] = [
    {
      id: 1,
      name: 'Wireless Headphones',
      price: 199.99,
      image:
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop',
      rating: 5,
    },
    {
      id: 2,
      name: 'Smart Fitness Watch',
      price: 149.99,
      image:
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop',
      rating: 4,
    },
    {
      id: 3,
      name: 'Mechanical Keyboard',
      price: 89.99,
      image:
        'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop',
      rating: 5,
    },
    {
      id: 4,
      name: 'Ergonomic Gaming Mouse',
      price: 59.99,
      image:
        'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500&auto=format&fit=crop',
      rating: 4,
    },
  ];

  constructor(private readonly storage: StoreStorageService) {}

  findAll(): Promise<Product[]> {
    return this.storage.read('products', this.initialProducts);
  }

  async findOne(id: number): Promise<Product> {
    const products = await this.findAll();
    const product = products.find((p) => p.id === id);
    if (!product) {
      throw new NotFoundException(`Product #${id} not found`);
    }
    return product;
  }
}
