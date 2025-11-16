import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { MenuService } from './menu.service';

@ApiTags('菜单')
@Controller('menu')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  @Get('list')
  @ApiOperation({ summary: '获取门店菜单' })
  async getMenu(@Query('storeId') storeId: number) {
    return this.menuService.getMenuByStore(storeId);
  }

  @Post('item/create')
  @ApiOperation({ summary: '创建菜品' })
  async createItem(@Body() body: any) {
    return this.menuService.createMenuItem(body);
  }
}
