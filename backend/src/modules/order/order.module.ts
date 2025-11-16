import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from '@/database/entities/order.entity';
import { OrderItem } from '@/database/entities/order-item.entity';
import { MenuItem } from '@/database/entities/menu-item.entity';
import { Table } from '@/database/entities/table.entity';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { CommissionModule } from '../commission/commission.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderItem, MenuItem, Table]),
    CommissionModule,
  ],
  controllers: [OrderController],
  providers: [OrderService],
  exports: [OrderService],
})
export class OrderModule {}
