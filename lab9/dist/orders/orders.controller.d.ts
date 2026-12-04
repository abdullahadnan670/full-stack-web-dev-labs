import { Request } from 'express';
import { AuthUserPayload } from '../common/guards/auth.guard';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrdersService } from './orders.service';
export declare class OrdersController {
    private readonly ordersService;
    private readonly logger;
    constructor(ordersService: OrdersService);
    create(dto: CreateOrderDto, req: Request & {
        user: AuthUserPayload;
    }): Promise<{
        message: string;
        order: import("./orders.service").Order;
    }>;
    findAll(): Promise<import("./orders.service").Order[]>;
}
