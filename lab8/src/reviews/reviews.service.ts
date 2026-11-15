import { Injectable } from '@nestjs/common';

export interface Review {
  id: number;
  author: string;
  rating: number;
  comment: string;
}

@Injectable()
export class ReviewsService {
  private reviews: Review[] = [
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

  findAll(): Review[] {
    return this.reviews;
  }

  create(body: Omit<Review, 'id'>): Review {
    const newReview: Review = { id: this.reviews.length + 1, ...body };
    this.reviews.push(newReview);
    return newReview;
  }
}