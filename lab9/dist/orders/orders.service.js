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
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const store_storage_service_1 = require("../database/store-storage.service");
let OrdersService = class OrdersService {
    storage;
    constructor(storage) {
        this.storage = storage;
    }
    async create(dto, userId) {
        const orders = await this.storage.read('orders', []);
        const newOrder = {
            id: orders.reduce((highestId, order) => Math.max(highestId, order.id), 0) + 1,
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
    findAll() {
        return this.storage.read('orders', []);
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [store_storage_service_1.StoreStorageService])
], OrdersService);
//# sourceMappingURL=orders.service.js.map