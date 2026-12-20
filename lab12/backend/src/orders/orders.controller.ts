import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { Roles } from '../common/decorators/roles.decorator';
import { AuthUserPayload } from '../common/guards/auth.guard';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  private readonly logger = new Logger('RequestFlow');

  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @Roles('USER')
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() dto: CreateOrderDto,
    @Req() req: Request & { user: AuthUserPayload },
  ) {
    this.logger.log('4/5. Pipe(ValidationPipe) passed -> Controller(OrdersController.create)');
    return this.ordersService.create(dto, req.user.id);
  }

  @Get()
  @Roles('USER')
  findAll() {
    this.logger.log('5. Controller(OrdersController.findAll)');
    return this.ordersService.findAll();
  }
}
