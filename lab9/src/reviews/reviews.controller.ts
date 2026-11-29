import { Body, Controller, Get, HttpCode, HttpStatus, Logger, Post } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { CreateReviewDto } from './dto/create-review.dto';
import { ReviewsService } from './reviews.service';

@Controller('reviews')
export class ReviewsController {
  private readonly logger = new Logger('RequestFlow');

  constructor(private readonly reviewsService: ReviewsService) {}

  @Public()
  @Get()
  findAll() {
    this.logger.log('5. Controller(ReviewsController.findAll)');
    return this.reviewsService.findAll();
  }

  @Post()
  @Roles('USER')
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateReviewDto) {
    this.logger.log('4/5. Pipe(ValidationPipe) passed -> Controller(ReviewsController.create)');
    return this.reviewsService.create(dto);
  }
}
