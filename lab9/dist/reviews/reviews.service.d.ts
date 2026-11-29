import { CreateReviewDto } from './dto/create-review.dto';
export interface Review {
    id: number;
    author: string;
    rating: number;
    comment: string;
}
export declare class ReviewsService {
    private reviews;
    findAll(): Review[];
    create(dto: CreateReviewDto): Review;
}
