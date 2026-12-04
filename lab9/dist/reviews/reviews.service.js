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
exports.ReviewsService = void 0;
const common_1 = require("@nestjs/common");
const store_storage_service_1 = require("../database/store-storage.service");
let ReviewsService = class ReviewsService {
    storage;
    initialReviews = [
        {
            id: 1,
            author: 'Sarah Jenkins',
            rating: 5,
            comment: 'The build quality of the wireless headphones exceeded my expectations. Fast delivery and exceptional noise cancellation!',
        },
        {
            id: 2,
            author: 'Michael Chen',
            rating: 5,
            comment: 'Ordered the mechanical keyboard for work and gaming. The keys feel incredibly smooth and responsive.',
        },
        {
            id: 3,
            author: 'Ali Adnan',
            rating: 4.5,
            comment: 'Awesome customer support and seamless checkout experience. Will definitely be shopping here again.',
        },
    ];
    constructor(storage) {
        this.storage = storage;
    }
    findAll() {
        return this.storage.read('reviews', this.initialReviews);
    }
    async create(dto) {
        const reviews = await this.findAll();
        const newReview = {
            id: reviews.reduce((highestId, review) => Math.max(highestId, review.id), 0) +
                1,
            author: dto.author.trim(),
            rating: dto.rating,
            comment: dto.comment.trim(),
        };
        await this.storage.write('reviews', [...reviews, newReview]);
        return newReview;
    }
};
exports.ReviewsService = ReviewsService;
exports.ReviewsService = ReviewsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [store_storage_service_1.StoreStorageService])
], ReviewsService);
//# sourceMappingURL=reviews.service.js.map