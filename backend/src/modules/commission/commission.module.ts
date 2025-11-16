import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { Order } from '@/database/entities/order.entity';
import { Merchant } from '@/database/entities/merchant.entity';
import { CommissionService } from './commission.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, Merchant]),
    ScheduleModule.forRoot(),
  ],
  providers: [CommissionService],
  exports: [CommissionService],
})
export class CommissionModule {}
