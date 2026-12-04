"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const store_storage_service_1 = require("../database/store-storage.service");
let ProductsService = class ProductsService {
    storage;
    initialProducts = [
        {
            id: 1,
            name: 'Wireless Headphones',
            price: 199.99,
            image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop',
            rating: 5,
        },
        {
            id: 2,
            name: 'Smart Fitness Watch',
            price: 149.99,
            image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop',
            rating: 4,
        },
        {
            id: 3,
            name: 'Mechanical Keyboard',
            price: 89.99,
            image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop',
            rating: 5,
        },
        {
            id: 4,
            name: 'Ergonomic Gaming Mouse',
            price: 59.99,
            image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500&auto=format&fit=crop',
            rating: 4,
        },
    ];
    constructor(storage) {
        this.storage = storage;
    }
    findAll() {
        return this.storage.read('products', this.initialProducts);
    }
    async findOne(id) {
        const products = await this.findAll();
        const product = products.find((p) => p.id === id);
        if (!product) {
            throw new common_1.NotFoundException(`Product #${id} not found`);
        }
        return product;
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [store_storage_service_1.StoreStorageService])
], ProductsService);
//# sourceMappingURL=products.service.js.map