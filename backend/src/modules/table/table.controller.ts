import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { TableService } from './table.service';

@ApiTags('桌台')
@Controller('table')
export class TableController {
  constructor(private readonly tableService: TableService) {}

  @Get('list')
  @ApiOperation({ summary: '获取门店桌台列表' })
  async getList(@Query('storeId') storeId: number) {
    return this.tableService.getTablesByStore(storeId);
  }

  @Post('create')
  @ApiOperation({ summary: '创建桌台' })
  async create(@Body() body: any) {
    return this.tableService.createTable(body);
  }
}
