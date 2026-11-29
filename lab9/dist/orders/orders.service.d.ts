import { CreateOrderDto } from './dto/create-order.dto';
export interface Order {
    id: number;
    userId: number;
    firstName: string;
    lastName: string;
    email: string;
    shippingAddress: string;
    paymentMethod: string;
    items: {
        id: number;
        name: string;
        price: number;
        qty: number;
    }[];
    total: number;
    createdAt: string;
}
export declare class OrdersService {
    private orders;
    create(dto: CreateOrderDto, userId: number): {
        message: string;
        order: Order;
    };
    findAll(): Order[];
}
