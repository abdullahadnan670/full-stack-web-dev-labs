import { StoreStorageService } from '../database/store-storage.service';
import { CreateReviewDto } from './dto/create-review.dto';
export interface Review {
    id: number;
    author: string;
    rating: number;
    comment: string;
}
export declare class ReviewsService {
    private readonly storage;
    private readonly initialReviews;
    constructor(storage: StoreStorageService);
    findAll(): Promise<Review[]>;
    create(dto: CreateReviewDto): Promise<Review>;
}
