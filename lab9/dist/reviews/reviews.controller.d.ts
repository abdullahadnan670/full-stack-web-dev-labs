import { CreateReviewDto } from './dto/create-review.dto';
import { ReviewsService } from './reviews.service';
export declare class ReviewsController {
    private readonly reviewsService;
    private readonly logger;
    constructor(reviewsService: ReviewsService);
    findAll(): import("./reviews.service").Review[];
    create(dto: CreateReviewDto): import("./reviews.service").Review;
}
