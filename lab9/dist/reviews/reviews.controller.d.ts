import { CreateReviewDto } from './dto/create-review.dto';
import { ReviewsService } from './reviews.service';
export declare class ReviewsController {
    private readonly reviewsService;
    private readonly logger;
    constructor(reviewsService: ReviewsService);
    findAll(): Promise<import("./reviews.service").Review[]>;
    create(dto: CreateReviewDto): Promise<import("./reviews.service").Review>;
}
