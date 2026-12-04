import { Injectable } from '@nestjs/common';
import { StoreStorageService } from '../database/store-storage.service';
import { CreateReviewDto } from './dto/create-review.dto';

export interface Review {
  id: number;
  author: string;
  rating: number;
  comment: string;
}

@Injectable()
export class ReviewsService {
  private readonly initialReviews: Review[] = [
    {
      id: 1,
      author: 'Sarah Jenkins',
      rating: 5,
      comment:
        'The build quality of the wireless headphones exceeded my expectations. Fast delivery and exceptional noise cancellation!',
    },
    {
      id: 2,
      author: 'Michael Chen',
      rating: 5,
      comment:
        'Ordered the mechanical keyboard for work and gaming. The keys feel incredibly smooth and responsive.',
    },
    {
      id: 3,
      author: 'Ali Adnan',
      rating: 4.5,
      comment:
        'Awesome customer support and seamless checkout experience. Will definitely be shopping here again.',
    },
  ];

  constructor(private readonly storage: StoreStorageService) {}

  findAll(): Promise<Review[]> {
    return this.storage.read('reviews', this.initialReviews);
  }

  async create(dto: CreateReviewDto): Promise<Review> {
    const reviews = await this.findAll();
    const newReview: Review = {
      id:
        reviews.reduce((highestId, review) => Math.max(highestId, review.id), 0) +
        1,
      author: dto.author.trim(),
      rating: dto.rating,
      comment: dto.comment.trim(),
    };
    await this.storage.write('reviews', [...reviews, newReview]);
    return newReview;
  }
}
