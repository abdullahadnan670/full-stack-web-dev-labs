import { StoreStorageService } from '../database/store-storage.service';
export interface Product {
    id: number;
    name: string;
    price: number;
    image: string;
    rating: number;
}
export declare class ProductsService {
    private readonly storage;
    private readonly initialProducts;
    constructor(storage: StoreStorageService);
    findAll(): Promise<Product[]>;
    findOne(id: number): Promise<Product>;
}
