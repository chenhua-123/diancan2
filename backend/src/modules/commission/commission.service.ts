import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Order } from '@/database/entities/order.entity';
import { Merchant } from '@/database/entities/merchant.entity';
import * as moment from 'moment';

/**
 * 抽佣和服务费计算服务
 */
@Injectable()
export class CommissionService {
  private readonly logger = new Logger(CommissionService.name);

  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(Merchant)
    private merchantRepository: Repository<Merchant>,
  ) {}

  /**
   * 计算订单的抽佣和服务费
   */
  async calculateOrderFees(orderId: number): Promise<{
    serviceFee: number;
    commissionFee: number;
    merchantIncome: number;
  }> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['merchant'],
    });

    if (!order) {
      throw new Error('订单不存在');
    }

    const merchant = await this.merchantRepository.findOne({
      where: { id: order.merchantId },
    });

    if (!merchant) {
      throw new Error('商户不存在');
    }

    // 计算服务费 (基于订单总额)
    const serviceFee = this.calculateServiceFee(
      order.totalAmount,
      merchant.serviceFeeRate,
    );

    // 计算平台抽佣 (基于订单总额)
    const commissionFee = this.calculateCommission(
      order.totalAmount,
      merchant.commissionRate,
    );

    // 计算商户实际收入
    const merchantIncome = order.actualAmount - serviceFee - commissionFee;

    // 更新订单
    order.serviceFee = serviceFee;
    order.commissionFee = commissionFee;
    order.merchantIncome = merchantIncome;

    await this.orderRepository.save(order);

    return {
      serviceFee,
      commissionFee,
      merchantIncome,
    };
  }

  /**
   * 计算服务费
   */
  private calculateServiceFee(amount: number, rate: number): number {
    return Math.round(amount * (rate / 100) * 100) / 100;
  }

  /**
   * 计算抽佣
   */
  private calculateCommission(amount: number, rate: number): number {
    return Math.round(amount * (rate / 100) * 100) / 100;
  }

  /**
   * 定时任务: 每月1日生成上月账单
   */
  @Cron('0 0 1 * *')
  async generateMonthlyBills() {
    this.logger.log('开始生成月度账单...');

    try {
      const lastMonth = moment().subtract(1, 'month').format('YYYY-MM');

      const merchants = await this.merchantRepository.find({
        where: { status: 1 },
      });

      for (const merchant of merchants) {
        await this.generateMerchantBill(merchant.id, lastMonth);
      }

      this.logger.log('月度账单生成完成');
    } catch (error) {
      this.logger.error(`生成月度账单失败: ${error.message}`, error.stack);
    }
  }

  /**
   * 生成商户账单
   */
  async generateMerchantBill(
    merchantId: number,
    billMonth: string,
  ): Promise<any> {
    const startDate = moment(billMonth).startOf('month').toDate();
    const endDate = moment(billMonth).endOf('month').toDate();

    // 统计该月订单数据
    const orders = await this.orderRepository
      .createQueryBuilder('order')
      .where('order.merchantId = :merchantId', { merchantId })
      .andWhere('order.paymentStatus = :paymentStatus', { paymentStatus: 1 })
      .andWhere('order.createdAt >= :startDate', { startDate })
      .andWhere('order.createdAt <= :endDate', { endDate })
      .getMany();

    let totalOrders = orders.length;
    let totalAmount = 0;
    let commissionAmount = 0;
    let serviceFeeAmount = 0;
    let refundAmount = 0;

    for (const order of orders) {
      totalAmount += order.actualAmount;
      commissionAmount += order.commissionFee;
      serviceFeeAmount += order.serviceFee;

      if (order.paymentStatus === 3) {
        refundAmount += order.actualAmount;
      }
    }

    const merchantReceivable = totalAmount - commissionAmount - serviceFeeAmount;
    const platformReceivable = commissionAmount + serviceFeeAmount;

    return {
      merchantId,
      billMonth,
      totalOrders,
      totalAmount,
      commissionAmount,
      serviceFeeAmount,
      refundAmount,
      merchantReceivable,
      platformReceivable,
    };
  }

  /**
   * 获取商户统计数据
   */
  async getMerchantStatistics(
    merchantId: number,
    startDate: Date,
    endDate: Date,
  ): Promise<any> {
    const orders = await this.orderRepository
      .createQueryBuilder('order')
      .where('order.merchantId = :merchantId', { merchantId })
      .andWhere('order.paymentStatus = :paymentStatus', { paymentStatus: 1 })
      .andWhere('order.createdAt >= :startDate', { startDate })
      .andWhere('order.createdAt <= :endDate', { endDate })
      .getMany();

    let totalAmount = 0;
    let totalCommission = 0;
    let totalServiceFee = 0;

    for (const order of orders) {
      totalAmount += order.actualAmount;
      totalCommission += order.commissionFee;
      totalServiceFee += order.serviceFee;
    }

    return {
      totalOrders: orders.length,
      totalAmount,
      totalCommission,
      totalServiceFee,
      merchantIncome: totalAmount - totalCommission - totalServiceFee,
    };
  }
}
