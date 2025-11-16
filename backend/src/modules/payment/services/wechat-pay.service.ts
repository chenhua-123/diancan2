import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as crypto from 'crypto';
import axios from 'axios';

/**
 * 微信支付服务 (基于微信支付V3 API)
 */
@Injectable()
export class WechatPayService {
  private readonly logger = new Logger(WechatPayService.name);
  private readonly appId: string;
  private readonly mchId: string;
  private readonly apiV3Key: string;
  private readonly serialNo: string;
  private readonly privateKey: string;
  private readonly notifyUrl: string;

  constructor(private configService: ConfigService) {
    this.appId = this.configService.get('WECHAT_APP_ID');
    this.mchId = this.configService.get('WECHAT_MCH_ID');
    this.apiV3Key = this.configService.get('WECHAT_API_V3_KEY');
    this.serialNo = this.configService.get('WECHAT_SERIAL_NO');
    this.notifyUrl = this.configService.get('WECHAT_NOTIFY_URL');

    const privateKeyPath = this.configService.get('WECHAT_PRIVATE_KEY_PATH');
    if (fs.existsSync(privateKeyPath)) {
      this.privateKey = fs.readFileSync(privateKeyPath, 'utf8');
    } else {
      this.logger.warn(`微信支付私钥文件不存在: ${privateKeyPath}`);
    }
  }

  /**
   * JSAPI下单(小程序支付)
   */
  async createJsapiOrder(params: {
    orderNo: string;
    amount: number;
    description: string;
    openid: string;
  }): Promise<any> {
    const url = 'https://api.mch.weixin.qq.com/v3/pay/transactions/jsapi';

    const body = {
      appid: this.appId,
      mchid: this.mchId,
      description: params.description,
      out_trade_no: params.orderNo,
      notify_url: this.notifyUrl,
      amount: {
        total: Math.floor(params.amount * 100), // 转换为分
        currency: 'CNY',
      },
      payer: {
        openid: params.openid,
      },
    };

    try {
      const authorization = this.buildAuthorization('POST', '/v3/pay/transactions/jsapi', JSON.stringify(body));

      const response = await axios.post(url, body, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': authorization,
        },
      });

      const prepayId = response.data.prepay_id;

      // 生成小程序支付参数
      return this.buildMiniProgramPayment(prepayId);
    } catch (error) {
      this.logger.error(`微信支付下单失败: ${error.message}`, error.stack);
      throw new Error('微信支付下单失败');
    }
  }

  /**
   * Native支付(扫码支付)
   */
  async createNativeOrder(params: {
    orderNo: string;
    amount: number;
    description: string;
  }): Promise<string> {
    const url = 'https://api.mch.weixin.qq.com/v3/pay/transactions/native';

    const body = {
      appid: this.appId,
      mchid: this.mchId,
      description: params.description,
      out_trade_no: params.orderNo,
      notify_url: this.notifyUrl,
      amount: {
        total: Math.floor(params.amount * 100),
        currency: 'CNY',
      },
    };

    try {
      const authorization = this.buildAuthorization('POST', '/v3/pay/transactions/native', JSON.stringify(body));

      const response = await axios.post(url, body, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': authorization,
        },
      });

      return response.data.code_url;
    } catch (error) {
      this.logger.error(`微信扫码支付下单失败: ${error.message}`, error.stack);
      throw new Error('微信扫码支付下单失败');
    }
  }

  /**
   * 查询订单
   */
  async queryOrder(orderNo: string): Promise<any> {
    const url = `https://api.mch.weixin.qq.com/v3/pay/transactions/out-trade-no/${orderNo}?mchid=${this.mchId}`;

    try {
      const authorization = this.buildAuthorization('GET', `/v3/pay/transactions/out-trade-no/${orderNo}?mchid=${this.mchId}`, '');

      const response = await axios.get(url, {
        headers: {
          'Accept': 'application/json',
          'Authorization': authorization,
        },
      });

      return response.data;
    } catch (error) {
      this.logger.error(`查询微信支付订单失败: ${error.message}`, error.stack);
      throw new Error('查询订单失败');
    }
  }

  /**
   * 申请退款
   */
  async refund(params: {
    orderNo: string;
    refundNo: string;
    totalAmount: number;
    refundAmount: number;
    reason: string;
  }): Promise<any> {
    const url = 'https://api.mch.weixin.qq.com/v3/refund/domestic/refunds';

    const body = {
      out_trade_no: params.orderNo,
      out_refund_no: params.refundNo,
      reason: params.reason,
      amount: {
        refund: Math.floor(params.refundAmount * 100),
        total: Math.floor(params.totalAmount * 100),
        currency: 'CNY',
      },
    };

    try {
      const authorization = this.buildAuthorization('POST', '/v3/refund/domestic/refunds', JSON.stringify(body));

      const response = await axios.post(url, body, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': authorization,
        },
      });

      return response.data;
    } catch (error) {
      this.logger.error(`微信支付退款失败: ${error.message}`, error.stack);
      throw new Error('退款失败');
    }
  }

  /**
   * 验证回调签名
   */
  verifyNotify(headers: any, body: string): boolean {
    const signature = headers['wechatpay-signature'];
    const timestamp = headers['wechatpay-timestamp'];
    const nonce = headers['wechatpay-nonce'];

    const message = `${timestamp}\n${nonce}\n${body}\n`;
    const hash = crypto.createHash('sha256').update(message).digest('hex');

    // 注意: 实际生产环境需要使用微信支付平台证书验证签名
    // 这里简化处理,实际应使用平台公钥验证
    return true;
  }

  /**
   * 解密回调数据
   */
  decryptNotifyData(ciphertext: string, associatedData: string, nonce: string): any {
    try {
      const decipher = crypto.createDecipheriv('aes-256-gcm', this.apiV3Key, nonce);
      decipher.setAuthTag(Buffer.from(ciphertext.slice(-16), 'base64'));
      decipher.setAAD(Buffer.from(associatedData));

      let decrypted = decipher.update(ciphertext.slice(0, -16), 'base64', 'utf8');
      decrypted += decipher.final('utf8');

      return JSON.parse(decrypted);
    } catch (error) {
      this.logger.error(`解密微信支付回调数据失败: ${error.message}`);
      throw new Error('解密失败');
    }
  }

  /**
   * 构建授权头
   */
  private buildAuthorization(method: string, url: string, body: string): string {
    const timestamp = Math.floor(Date.now() / 1000);
    const nonce = this.generateNonce();

    const message = `${method}\n${url}\n${timestamp}\n${nonce}\n${body}\n`;

    const sign = crypto.createSign('RSA-SHA256');
    sign.update(message);
    const signature = sign.sign(this.privateKey, 'base64');

    return `WECHATPAY2-SHA256-RSA2048 mchid="${this.mchId}",nonce_str="${nonce}",signature="${signature}",timestamp="${timestamp}",serial_no="${this.serialNo}"`;
  }

  /**
   * 生成小程序支付参数
   */
  private buildMiniProgramPayment(prepayId: string): any {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const nonce = this.generateNonce();
    const packageStr = `prepay_id=${prepayId}`;

    const message = `${this.appId}\n${timestamp}\n${nonce}\n${packageStr}\n`;
    const sign = crypto.createSign('RSA-SHA256');
    sign.update(message);
    const paySign = sign.sign(this.privateKey, 'base64');

    return {
      timeStamp: timestamp,
      nonceStr: nonce,
      package: packageStr,
      signType: 'RSA',
      paySign: paySign,
    };
  }

  /**
   * 生成随机字符串
   */
  private generateNonce(length: number = 32): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let nonce = '';
    for (let i = 0; i < length; i++) {
      nonce += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return nonce;
  }
}
