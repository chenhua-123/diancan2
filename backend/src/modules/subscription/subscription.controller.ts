import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { SubscriptionService } from './subscription.service';

@ApiTags('订阅')
@Controller('subscription')
export class SubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @Get('plans')
  @ApiOperation({ summary: '获取所有套餐' })
  async getPlans() {
    return this.subscriptionService.getPlans();
  }

  @Get('plans/:planCode')
  @ApiOperation({ summary: '获取套餐详情' })
  async getPlanDetail(@Param('planCode') planCode: string) {
    return this.subscriptionService.getPlanDetail(planCode);
  }

  @Post('subscribe')
  @ApiOperation({ summary: '订阅套餐' })
  async subscribe(@Body() body: any) {
    return this.subscriptionService.subscribe(body);
  }

  @Post('cancel')
  @ApiOperation({ summary: '取消订阅' })
  async cancel(@Body() body: { merchantId: number }) {
    await this.subscriptionService.cancelSubscription(body.merchantId);
    return { message: '取消订阅成功' };
  }

  @Post('start-trial')
  @ApiOperation({ summary: '启动试用' })
  async startTrial(@Body() body: { merchantId: number; trialDays?: number }) {
    await this.subscriptionService.startTrial(body.merchantId, body.trialDays);
    return { message: '试用启动成功' };
  }
}
