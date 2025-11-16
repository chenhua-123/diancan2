import * as moment from 'moment';

/**
 * 生成唯一编号工具类
 */
export class GeneratorUtil {
  /**
   * 生成商户编号
   */
  static generateMerchantNo(): string {
    const timestamp = moment().format('YYYYMMDDHHmmss');
    const random = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, '0');
    return `M${timestamp}${random}`;
  }

  /**
   * 生成门店编号
   */
  static generateStoreNo(merchantId: number): string {
    const timestamp = moment().format('YYYYMMDDHHmmss');
    const merchantPart = merchantId.toString().padStart(6, '0');
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, '0');
    return `S${merchantPart}${timestamp}${random}`;
  }

  /**
   * 生成订单号
   */
  static generateOrderNo(): string {
    const timestamp = moment().format('YYYYMMDDHHmmssSSS');
    const random = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, '0');
    return `O${timestamp}${random}`;
  }

  /**
   * 生成支付单号
   */
  static generatePaymentNo(): string {
    const timestamp = moment().format('YYYYMMDDHHmmssSSS');
    const random = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, '0');
    return `P${timestamp}${random}`;
  }

  /**
   * 生成发票号
   */
  static generateInvoiceNo(): string {
    const timestamp = moment().format('YYYYMMDDHHmmss');
    const random = Math.floor(Math.random() * 100000)
      .toString()
      .padStart(5, '0');
    return `I${timestamp}${random}`;
  }

  /**
   * 生成订阅单号
   */
  static generateSubscriptionNo(): string {
    const timestamp = moment().format('YYYYMMDDHHmmss');
    const random = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, '0');
    return `SUB${timestamp}${random}`;
  }

  /**
   * 生成账单号
   */
  static generateBillNo(merchantId: number, month: string): string {
    const merchantPart = merchantId.toString().padStart(6, '0');
    const monthPart = month.replace('-', '');
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, '0');
    return `B${merchantPart}${monthPart}${random}`;
  }

  /**
   * 生成结算单号
   */
  static generateSettlementNo(): string {
    const timestamp = moment().format('YYYYMMDDHHmmss');
    const random = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, '0');
    return `ST${timestamp}${random}`;
  }

  /**
   * 生成菜品编号
   */
  static generateItemNo(categoryId: number): string {
    const timestamp = moment().format('YYMMDDHHmmss');
    const categoryPart = categoryId.toString().padStart(4, '0');
    const random = Math.floor(Math.random() * 100)
      .toString()
      .padStart(2, '0');
    return `ITEM${categoryPart}${timestamp}${random}`;
  }
}
