import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { Payment } from '@/database/entities/payment.entity';
import { Order } from '@/database/entities/order.entity';
import { PaymentController } from './payment.controller';
import { PaymentService } from './payment.service';
import { WechatPayService } from './services/wechat-pay.service';
import { AlipayService } from './services/alipay.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Payment, Order]),
    ConfigModule,
  ],
  controllers: [PaymentController],
  providers: [PaymentService, WechatPayService, AlipayService],
  exports: [PaymentService, WechatPayService, AlipayService],
})
export class PaymentModule {}
