import { Controller, Post, Body, Headers, Req, Res } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PaymentService } from './payment.service';
import { Request, Response } from 'express';

@ApiTags('支付')
@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('create')
  @ApiOperation({ summary: '创建支付' })
  async create(@Body() body: any) {
    return this.paymentService.createPayment(body);
  }

  @Post('wechat/notify')
  @ApiOperation({ summary: '微信支付回调' })
  async wechatNotify(
    @Headers() headers: any,
    @Body() body: any,
    @Res() res: Response,
  ) {
    try {
      await this.paymentService.handleWechatNotify(headers, body);
      res.status(200).json({ code: 'SUCCESS', message: '成功' });
    } catch (error) {
      res.status(200).json({ code: 'FAIL', message: error.message });
    }
  }

  @Post('alipay/notify')
  @ApiOperation({ summary: '支付宝支付回调' })
  async alipayNotify(@Req() req: Request, @Res() res: Response) {
    try {
      await this.paymentService.handleAlipayNotify(req.body);
      res.send('success');
    } catch (error) {
      res.send('fail');
    }
  }

  @Post('refund')
  @ApiOperation({ summary: '申请退款' })
  async refund(@Body() body: { paymentNo: string; reason: string }) {
    await this.paymentService.refund(body.paymentNo, body.reason);
    return { message: '退款申请成功' };
  }
}
