import { ProductsService } from './products.service';
export declare class ProductsController {
    private readonly productsService;
    private readonly logger;
    constructor(productsService: ProductsService);
    findAll(): import("./products.service").Product[];
    findOne(id: number): import("./products.service").Product;
}
