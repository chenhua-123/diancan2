import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { MerchantService } from './merchant.service';

@ApiTags('商户')
@Controller('merchant')
export class MerchantController {
  constructor(private readonly merchantService: MerchantService) {}

  @Post('create')
  @ApiOperation({ summary: '创建商户' })
  async create(@Body() body: any) {
    return this.merchantService.createMerchant(body);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取商户详情' })
  async getDetail(@Param('id') id: number) {
    return this.merchantService.getMerchant(id);
  }

  @Post('store/create')
  @ApiOperation({ summary: '创建门店' })
  async createStore(@Body() body: any) {
    return this.merchantService.createStore(body);
  }
}
