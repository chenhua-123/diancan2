import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MenuCategory } from '@/database/entities/menu-category.entity';
import { MenuItem } from '@/database/entities/menu-item.entity';
import { GeneratorUtil } from '@/common/utils/generator.util';

@Injectable()
export class MenuService {
  constructor(
    @InjectRepository(MenuCategory)
    private categoryRepository: Repository<MenuCategory>,
    @InjectRepository(MenuItem)
    private menuItemRepository: Repository<MenuItem>,
  ) {}

  async getMenuByStore(storeId: number): Promise<any> {
    const categories = await this.categoryRepository.find({
      where: { storeId, status: 1 },
      order: { sortOrder: 'ASC' },
    });

    const result = [];
    for (const category of categories) {
      const items = await this.menuItemRepository.find({
        where: { categoryId: category.id, status: 1 },
        order: { sortOrder: 'ASC' },
      });
      result.push({ ...category, items });
    }

    return result;
  }

  async createMenuItem(data: Partial<MenuItem>): Promise<MenuItem> {
    const itemNo = GeneratorUtil.generateItemNo(data.categoryId);
    const menuItem = this.menuItemRepository.create({
      ...data,
      itemNo,
    });
    return this.menuItemRepository.save(menuItem);
  }
}
