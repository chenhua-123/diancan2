import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cron } from '@nestjs/schedule';
import { SubscriptionPlan } from '@/database/entities/subscription-plan.entity';
import { Merchant } from '@/database/entities/merchant.entity';
import * as moment from 'moment';

/**
 * SaaS订阅管理服务
 */
@Injectable()
export class SubscriptionService {
  private readonly logger = new Logger(SubscriptionService.name);

  constructor(
    @InjectRepository(SubscriptionPlan)
    private planRepository: Repository<SubscriptionPlan>,
    @InjectRepository(Merchant)
    private merchantRepository: Repository<Merchant>,
  ) {}

  /**
   * 获取所有套餐
   */
  async getPlans(): Promise<SubscriptionPlan[]> {
    return this.planRepository.find({
      where: { status: 1 },
      order: { sortOrder: 'ASC' },
    });
  }

  /**
   * 获取套餐详情
   */
  async getPlanDetail(planCode: string): Promise<SubscriptionPlan> {
    const plan = await this.planRepository.findOne({
      where: { planCode },
    });

    if (!plan) {
      throw new Error('套餐不存在');
    }

    return plan;
  }

  /**
   * 商户订阅套餐
   */
  async subscribe(params: {
    merchantId: number;
    planCode: string;
    billingCycle: 1 | 2; // 1-月付, 2-年付
  }): Promise<any> {
    const plan = await this.getPlanDetail(params.planCode);
    const merchant = await this.merchantRepository.findOne({
      where: { id: params.merchantId },
    });

    if (!merchant) {
      throw new Error('商户不存在');
    }

    // 计算订阅费用
    const amount =
      params.billingCycle === 2 ? plan.annualPrice : plan.price;

    // 计算订阅期限
    const startDate = new Date();
    const endDate =
      params.billingCycle === 2
        ? moment(startDate).add(1, 'year').toDate()
        : moment(startDate).add(1, 'month').toDate();

    // 更新商户订阅状态
    merchant.subscriptionStatus = 2;
    merchant.subscriptionExpireAt = endDate;
    merchant.commissionRate = plan.commissionRate;
    merchant.serviceFeeRate = plan.serviceFeeRate;

    await this.merchantRepository.save(merchant);

    return {
      merchantId: merchant.id,
      planCode: plan.planCode,
      planName: plan.name,
      amount,
      startDate,
      endDate,
      billingCycle: params.billingCycle,
    };
  }

  /**
   * 取消订阅
   */
  async cancelSubscription(merchantId: number): Promise<void> {
    const merchant = await this.merchantRepository.findOne({
      where: { id: merchantId },
    });

    if (!merchant) {
      throw new Error('商户不存在');
    }

    merchant.subscriptionStatus = 3;
    await this.merchantRepository.save(merchant);
  }

  /**
   * 启动试用
   */
  async startTrial(merchantId: number, trialDays: number = 30): Promise<void> {
    const merchant = await this.merchantRepository.findOne({
      where: { id: merchantId },
    });

    if (!merchant) {
      throw new Error('商户不存在');
    }

    merchant.subscriptionStatus = 1;
    merchant.trialExpireAt = moment().add(trialDays, 'days').toDate();

    await this.merchantRepository.save(merchant);
  }

  /**
   * 定时任务: 每天检查订阅过期
   */
  @Cron('0 0 * * *')
  async checkSubscriptionExpiry() {
    this.logger.log('开始检查订阅过期...');

    try {
      const now = new Date();

      // 查找订阅已过期的商户
      const expiredMerchants = await this.merchantRepository
        .createQueryBuilder('merchant')
        .where('merchant.subscriptionStatus = :status', { status: 2 })
        .andWhere('merchant.subscriptionExpireAt <= :now', { now })
        .getMany();

      for (const merchant of expiredMerchants) {
        merchant.subscriptionStatus = 3;
        await this.merchantRepository.save(merchant);
        this.logger.log(`商户 ${merchant.id} 订阅已过期`);
      }

      // 查找试用期已过期的商户
      const expiredTrialMerchants = await this.merchantRepository
        .createQueryBuilder('merchant')
        .where('merchant.subscriptionStatus = :status', { status: 1 })
        .andWhere('merchant.trialExpireAt <= :now', { now })
        .getMany();

      for (const merchant of expiredTrialMerchants) {
        merchant.subscriptionStatus = 3;
        await this.merchantRepository.save(merchant);
        this.logger.log(`商户 ${merchant.id} 试用期已过期`);
      }

      this.logger.log('订阅过期检查完成');
    } catch (error) {
      this.logger.error(`检查订阅过期失败: ${error.message}`, error.stack);
    }
  }
}
