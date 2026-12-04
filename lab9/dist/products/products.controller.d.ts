import { ProductsService } from './products.service';
export declare class ProductsController {
    private readonly productsService;
    private readonly logger;
    constructor(productsService: ProductsService);
    findAll(): Promise<import("./products.service").Product[]>;
    findOne(id: number): Promise<import("./products.service").Product>;
}
