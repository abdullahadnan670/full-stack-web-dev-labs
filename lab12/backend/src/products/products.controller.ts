import { Controller, Get, Logger, Param, ParseIntPipe } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  private readonly logger = new Logger('RequestFlow');

  constructor(private readonly productsService: ProductsService) {}

  @Public()
  @Get()
  findAll() {
    this.logger.log('5. Controller(ProductsController.findAll)');
    return this.productsService.findAll();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    this.logger.log(`4/5. Pipe(ParseIntPipe) passed -> Controller(ProductsController.findOne(${id}))`);
    return this.productsService.findOne(id);
  }
}
