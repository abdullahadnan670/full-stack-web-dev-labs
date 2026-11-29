export declare class OrderItemDto {
    id: number;
    name: string;
    price: number;
    qty: number;
}
export declare class CreateOrderDto {
    firstName: string;
    lastName: string;
    email: string;
    shippingAddress: string;
    paymentMethod: string;
    items: OrderItemDto[];
    total: number;
}
