import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as crypto from 'crypto';
import axios from 'axios';

/**
 * 支付宝支付服务
 */
@Injectable()
export class AlipayService {
  private readonly logger = new Logger(AlipayService.name);
  private readonly appId: string;
  private readonly privateKey: string;
  private readonly alipayPublicKey: string;
  private readonly gateway: string;
  private readonly notifyUrl: string;

  constructor(private configService: ConfigService) {
    this.appId = this.configService.get('ALIPAY_APP_ID');
    this.gateway = this.configService.get('ALIPAY_GATEWAY');
    this.notifyUrl = this.configService.get('ALIPAY_NOTIFY_URL');

    const privateKeyPath = this.configService.get('ALIPAY_PRIVATE_KEY_PATH');
    const publicKeyPath = this.configService.get('ALIPAY_PUBLIC_KEY_PATH');

    if (fs.existsSync(privateKeyPath)) {
      this.privateKey = fs.readFileSync(privateKeyPath, 'utf8');
    } else {
      this.logger.warn(`支付宝私钥文件不存在: ${privateKeyPath}`);
    }

    if (fs.existsSync(publicKeyPath)) {
      this.alipayPublicKey = fs.readFileSync(publicKeyPath, 'utf8');
    } else {
      this.logger.warn(`支付宝公钥文件不存在: ${publicKeyPath}`);
    }
  }

  /**
   * 手机网站支付
   */
  async createWapPayment(params: {
    orderNo: string;
    amount: number;
    subject: string;
    returnUrl?: string;
  }): Promise<string> {
    const bizContent = {
      out_trade_no: params.orderNo,
      total_amount: params.amount.toFixed(2),
      subject: params.subject,
      product_code: 'QUICK_WAP_WAY',
    };

    const commonParams = {
      app_id: this.appId,
      method: 'alipay.trade.wap.pay',
      charset: 'utf-8',
      sign_type: 'RSA2',
      timestamp: this.getTimestamp(),
      version: '1.0',
      notify_url: this.notifyUrl,
      biz_content: JSON.stringify(bizContent),
    };

    if (params.returnUrl) {
      commonParams['return_url'] = params.returnUrl;
    }

    const sign = this.sign(commonParams);
    commonParams['sign'] = sign;

    return `${this.gateway}?${this.buildQuery(commonParams)}`;
  }

  /**
   * APP支付
   */
  async createAppPayment(params: {
    orderNo: string;
    amount: number;
    subject: string;
  }): Promise<string> {
    const bizContent = {
      out_trade_no: params.orderNo,
      total_amount: params.amount.toFixed(2),
      subject: params.subject,
      product_code: 'QUICK_MSECURITY_PAY',
    };

    const commonParams = {
      app_id: this.appId,
      method: 'alipay.trade.app.pay',
      charset: 'utf-8',
      sign_type: 'RSA2',
      timestamp: this.getTimestamp(),
      version: '1.0',
      notify_url: this.notifyUrl,
      biz_content: JSON.stringify(bizContent),
    };

    const sign = this.sign(commonParams);
    commonParams['sign'] = sign;

    return this.buildQuery(commonParams);
  }

  /**
   * 扫码支付
   */
  async createQrPayment(params: {
    orderNo: string;
    amount: number;
    subject: string;
  }): Promise<string> {
    const bizContent = {
      out_trade_no: params.orderNo,
      total_amount: params.amount.toFixed(2),
      subject: params.subject,
    };

    const commonParams = {
      app_id: this.appId,
      method: 'alipay.trade.precreate',
      charset: 'utf-8',
      sign_type: 'RSA2',
      timestamp: this.getTimestamp(),
      version: '1.0',
      notify_url: this.notifyUrl,
      biz_content: JSON.stringify(bizContent),
    };

    const sign = this.sign(commonParams);
    commonParams['sign'] = sign;

    try {
      const response = await axios.post(this.gateway, null, {
        params: commonParams,
      });

      const result = response.data.alipay_trade_precreate_response;
      if (result.code === '10000') {
        return result.qr_code;
      } else {
        throw new Error(result.sub_msg || result.msg);
      }
    } catch (error) {
      this.logger.error(`支付宝扫码支付失败: ${error.message}`, error.stack);
      throw new Error('支付宝扫码支付失败');
    }
  }

  /**
   * 查询订单
   */
  async queryOrder(orderNo: string): Promise<any> {
    const bizContent = {
      out_trade_no: orderNo,
    };

    const commonParams = {
      app_id: this.appId,
      method: 'alipay.trade.query',
      charset: 'utf-8',
      sign_type: 'RSA2',
      timestamp: this.getTimestamp(),
      version: '1.0',
      biz_content: JSON.stringify(bizContent),
    };

    const sign = this.sign(commonParams);
    commonParams['sign'] = sign;

    try {
      const response = await axios.post(this.gateway, null, {
        params: commonParams,
      });

      const result = response.data.alipay_trade_query_response;
      if (result.code === '10000') {
        return result;
      } else {
        throw new Error(result.sub_msg || result.msg);
      }
    } catch (error) {
      this.logger.error(`查询支付宝订单失败: ${error.message}`, error.stack);
      throw new Error('查询订单失败');
    }
  }

  /**
   * 申请退款
   */
  async refund(params: {
    orderNo: string;
    refundNo: string;
    refundAmount: number;
    refundReason?: string;
  }): Promise<any> {
    const bizContent = {
      out_trade_no: params.orderNo,
      out_request_no: params.refundNo,
      refund_amount: params.refundAmount.toFixed(2),
      refund_reason: params.refundReason || '用户申请退款',
    };

    const commonParams = {
      app_id: this.appId,
      method: 'alipay.trade.refund',
      charset: 'utf-8',
      sign_type: 'RSA2',
      timestamp: this.getTimestamp(),
      version: '1.0',
      biz_content: JSON.stringify(bizContent),
    };

    const sign = this.sign(commonParams);
    commonParams['sign'] = sign;

    try {
      const response = await axios.post(this.gateway, null, {
        params: commonParams,
      });

      const result = response.data.alipay_trade_refund_response;
      if (result.code === '10000') {
        return result;
      } else {
        throw new Error(result.sub_msg || result.msg);
      }
    } catch (error) {
      this.logger.error(`支付宝退款失败: ${error.message}`, error.stack);
      throw new Error('退款失败');
    }
  }

  /**
   * 验证回调签名
   */
  verifyNotify(params: any): boolean {
    const sign = params.sign;
    delete params.sign;
    delete params.sign_type;

    const signStr = this.getSignContent(params);

    try {
      const verify = crypto.createVerify('RSA-SHA256');
      verify.update(signStr, 'utf8');
      return verify.verify(this.alipayPublicKey, sign, 'base64');
    } catch (error) {
      this.logger.error(`验证支付宝签名失败: ${error.message}`);
      return false;
    }
  }

  /**
   * 签名
   */
  private sign(params: any): string {
    const signStr = this.getSignContent(params);
    const sign = crypto.createSign('RSA-SHA256');
    sign.update(signStr, 'utf8');
    return sign.sign(this.privateKey, 'base64');
  }

  /**
   * 获取签名内容
   */
  private getSignContent(params: any): string {
    const sortedKeys = Object.keys(params).sort();
    const signParams = [];

    for (const key of sortedKeys) {
      const value = params[key];
      if (value !== '' && value !== null && value !== undefined) {
        signParams.push(`${key}=${value}`);
      }
    }

    return signParams.join('&');
  }

  /**
   * 构建查询字符串
   */
  private buildQuery(params: any): string {
    const queryParts = [];
    for (const key in params) {
      if (params[key] !== '' && params[key] !== null && params[key] !== undefined) {
        queryParts.push(`${key}=${encodeURIComponent(params[key])}`);
      }
    }
    return queryParts.join('&');
  }

  /**
   * 获取时间戳
   */
  private getTimestamp(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }
}
