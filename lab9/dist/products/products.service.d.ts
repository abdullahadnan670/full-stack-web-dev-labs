export interface Product {
    id: number;
    name: string;
    price: number;
    image: string;
    rating: number;
}
export declare class ProductsService {
    private products;
    findAll(): Product[];
    findOne(id: number): Product;
}
