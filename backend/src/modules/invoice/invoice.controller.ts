import { Controller, Post, Get, Query, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { InvoiceService } from './invoice.service';

@ApiTags('发票')
@Controller('invoice')
export class InvoiceController {
  constructor(private readonly invoiceService: InvoiceService) {}

  @Post('create')
  @ApiOperation({ summary: '申请开具发票' })
  async create(@Body() body: any) {
    return this.invoiceService.createInvoice(body);
  }

  @Get('detail')
  @ApiOperation({ summary: '查询发票详情' })
  async getDetail(@Query('invoiceNo') invoiceNo: string) {
    return this.invoiceService.getInvoice(invoiceNo);
  }

  @Get('by-order')
  @ApiOperation({ summary: '根据订单号查询发票' })
  async getByOrderNo(@Query('orderNo') orderNo: string) {
    return this.invoiceService.getInvoiceByOrderNo(orderNo);
  }
}
