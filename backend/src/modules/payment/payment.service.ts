import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from '@/database/entities/payment.entity';
import { Order } from '@/database/entities/order.entity';
import { WechatPayService } from './services/wechat-pay.service';
import { AlipayService } from './services/alipay.service';
import { GeneratorUtil } from '@/common/utils/generator.util';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    private wechatPayService: WechatPayService,
    private alipayService: AlipayService,
  ) {}

  /**
   * 创建支付
   */
  async createPayment(params: {
    orderNo: string;
    paymentMethod: 'wechat' | 'alipay' | 'card';
    openid?: string;
  }): Promise<any> {
    // 查询订单
    const order = await this.orderRepository.findOne({
      where: { orderNo: params.orderNo },
    });

    if (!order) {
      throw new Error('订单不存在');
    }

    if (order.paymentStatus === 1) {
      throw new Error('订单已支付');
    }

    // 创建支付记录
    const paymentNo = GeneratorUtil.generatePaymentNo();
    const payment = this.paymentRepository.create({
      paymentNo,
      orderNo: params.orderNo,
      merchantId: order.merchantId,
      customerId: order.customerId,
      paymentMethod: params.paymentMethod,
      amount: order.actualAmount,
      status: 0,
    });

    await this.paymentRepository.save(payment);

    // 调用支付接口
    let paymentData;

    if (params.paymentMethod === 'wechat') {
      if (!params.openid) {
        throw new Error('缺少openid参数');
      }

      paymentData = await this.wechatPayService.createJsapiOrder({
        orderNo: paymentNo,
        amount: order.actualAmount,
        description: `订单支付-${order.orderNo}`,
        openid: params.openid,
      });
    } else if (params.paymentMethod === 'alipay') {
      paymentData = await this.alipayService.createWapPayment({
        orderNo: paymentNo,
        amount: order.actualAmount,
        subject: `订单支付-${order.orderNo}`,
      });
    } else {
      throw new Error('不支持的支付方式');
    }

    return {
      paymentNo,
      paymentMethod: params.paymentMethod,
      amount: order.actualAmount,
      paymentData,
    };
  }

  /**
   * 处理微信支付回调
   */
  async handleWechatNotify(headers: any, body: any): Promise<void> {
    // 验证签名
    const isValid = this.wechatPayService.verifyNotify(headers, JSON.stringify(body));
    if (!isValid) {
      throw new Error('签名验证失败');
    }

    // 解密数据
    const resource = body.resource;
    const data = this.wechatPayService.decryptNotifyData(
      resource.ciphertext,
      resource.associated_data,
      resource.nonce,
    );

    const paymentNo = data.out_trade_no;
    const transactionId = data.transaction_id;
    const tradeState = data.trade_state;

    // 更新支付记录
    const payment = await this.paymentRepository.findOne({
      where: { paymentNo },
    });

    if (!payment) {
      throw new Error('支付记录不存在');
    }

    if (tradeState === 'SUCCESS') {
      payment.status = 1;
      payment.transactionId = transactionId;
      payment.paidAt = new Date();
      payment.callbackData = data;

      await this.paymentRepository.save(payment);

      // 更新订单状态
      await this.updateOrderPaymentStatus(payment.orderNo, true, transactionId);
    }
  }

  /**
   * 处理支付宝回调
   */
  async handleAlipayNotify(params: any): Promise<void> {
    // 验证签名
    const isValid = this.alipayService.verifyNotify(params);
    if (!isValid) {
      throw new Error('签名验证失败');
    }

    const paymentNo = params.out_trade_no;
    const transactionId = params.trade_no;
    const tradeStatus = params.trade_status;

    // 更新支付记录
    const payment = await this.paymentRepository.findOne({
      where: { paymentNo },
    });

    if (!payment) {
      throw new Error('支付记录不存在');
    }

    if (tradeStatus === 'TRADE_SUCCESS' || tradeStatus === 'TRADE_FINISHED') {
      payment.status = 1;
      payment.transactionId = transactionId;
      payment.paidAt = new Date();
      payment.callbackData = params;

      await this.paymentRepository.save(payment);

      // 更新订单状态
      await this.updateOrderPaymentStatus(payment.orderNo, true, transactionId);
    }
  }

  /**
   * 申请退款
   */
  async refund(paymentNo: string, reason: string): Promise<void> {
    const payment = await this.paymentRepository.findOne({
      where: { paymentNo },
    });

    if (!payment) {
      throw new Error('支付记录不存在');
    }

    if (payment.status !== 1) {
      throw new Error('支付未成功,无法退款');
    }

    const refundNo = GeneratorUtil.generatePaymentNo();

    try {
      if (payment.paymentMethod === 'wechat') {
        await this.wechatPayService.refund({
          orderNo: paymentNo,
          refundNo,
          totalAmount: payment.amount,
          refundAmount: payment.amount,
          reason,
        });
      } else if (payment.paymentMethod === 'alipay') {
        await this.alipayService.refund({
          orderNo: paymentNo,
          refundNo,
          refundAmount: payment.amount,
          refundReason: reason,
        });
      }

      // 更新支付记录
      payment.status = 3;
      payment.refundAmount = payment.amount;
      payment.refundAt = new Date();
      payment.refundReason = reason;

      await this.paymentRepository.save(payment);

      // 更新订单状态
      await this.updateOrderPaymentStatus(payment.orderNo, false, null);
    } catch (error) {
      this.logger.error(`退款失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 更新订单支付状态
   */
  private async updateOrderPaymentStatus(
    orderNo: string,
    isPaid: boolean,
    transactionId: string | null,
  ): Promise<void> {
    const order = await this.orderRepository.findOne({
      where: { orderNo },
    });

    if (order) {
      if (isPaid) {
        order.paymentStatus = 1;
        order.status = 2;
        order.paymentTime = new Date();
      } else {
        order.paymentStatus = 3;
        order.status = 6;
      }

      await this.orderRepository.save(order);
    }
  }
}
