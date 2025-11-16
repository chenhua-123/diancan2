import { Controller, Post, Get, Body, Query, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { OrderService } from './order.service';

@ApiTags('订单')
@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post('create')
  @ApiOperation({ summary: '创建订单' })
  async create(@Body() body: any) {
    return this.orderService.createOrder(body);
  }

  @Post('add-items')
  @ApiOperation({ summary: '加菜' })
  async addItems(@Body() body: any) {
    return this.orderService.addOrderItems(body);
  }

  @Get(':orderNo')
  @ApiOperation({ summary: '获取订单详情' })
  async getDetail(@Param('orderNo') orderNo: string) {
    return this.orderService.getOrder(orderNo);
  }

  @Post('complete')
  @ApiOperation({ summary: '完成订单' })
  async complete(@Body() body: { orderNo: string }) {
    await this.orderService.completeOrder(body.orderNo);
    return { message: '订单已完成' };
  }
}
