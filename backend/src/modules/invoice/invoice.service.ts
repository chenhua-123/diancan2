import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Invoice } from '@/database/entities/invoice.entity';
import { Order } from '@/database/entities/order.entity';
import { GeneratorUtil } from '@/common/utils/generator.util';
import axios from 'axios';

@Injectable()
export class InvoiceService {
  private readonly logger = new Logger(InvoiceService.name);
  private readonly invoiceApiUrl: string;
  private readonly invoiceApiKey: string;
  private readonly invoiceApiSecret: string;

  constructor(
    @InjectRepository(Invoice)
    private invoiceRepository: Repository<Invoice>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    private configService: ConfigService,
  ) {
    this.invoiceApiUrl = this.configService.get('INVOICE_API_URL');
    this.invoiceApiKey = this.configService.get('INVOICE_API_KEY');
    this.invoiceApiSecret = this.configService.get('INVOICE_API_SECRET');
  }

  /**
   * 申请开具发票
   */
  async createInvoice(params: {
    orderNo: string;
    invoiceType: number;
    titleType: number;
    title: string;
    taxNo?: string;
    email?: string;
    phone?: string;
  }): Promise<Invoice> {
    // 查询订单
    const order = await this.orderRepository.findOne({
      where: { orderNo: params.orderNo },
    });

    if (!order) {
      throw new Error('订单不存在');
    }

    if (order.paymentStatus !== 1) {
      throw new Error('订单未支付');
    }

    // 检查是否已开具发票
    const existingInvoice = await this.invoiceRepository.findOne({
      where: { orderNo: params.orderNo },
    });

    if (existingInvoice) {
      throw new Error('该订单已开具发票');
    }

    // 创建发票记录
    const invoiceNo = GeneratorUtil.generateInvoiceNo();
    const taxAmount = order.actualAmount * 0.06; // 6%税率示例

    const invoice = this.invoiceRepository.create({
      invoiceNo,
      orderNo: params.orderNo,
      merchantId: order.merchantId,
      customerId: order.customerId,
      invoiceType: params.invoiceType,
      titleType: params.titleType,
      title: params.title,
      taxNo: params.taxNo,
      amount: order.actualAmount,
      taxAmount,
      email: params.email,
      phone: params.phone,
      status: 0,
    });

    await this.invoiceRepository.save(invoice);

    // 异步调用第三方发票服务开具发票
    this.issueInvoice(invoice.id).catch((error) => {
      this.logger.error(`开具发票失败: ${error.message}`, error.stack);
    });

    return invoice;
  }

  /**
   * 调用第三方服务开具发票
   */
  private async issueInvoice(invoiceId: number): Promise<void> {
    const invoice = await this.invoiceRepository.findOne({
      where: { id: invoiceId },
    });

    if (!invoice) {
      return;
    }

    try {
      // 这里是示例代码,实际需要根据具体的发票服务商API调整
      const response = await axios.post(
        `${this.invoiceApiUrl}/api/invoice/issue`,
        {
          invoice_no: invoice.invoiceNo,
          title: invoice.title,
          tax_no: invoice.taxNo,
          amount: invoice.amount,
          tax_amount: invoice.taxAmount,
          invoice_type: invoice.invoiceType,
        },
        {
          headers: {
            'X-API-Key': this.invoiceApiKey,
            'X-API-Secret': this.invoiceApiSecret,
          },
        },
      );

      if (response.data.code === 0) {
        // 开具成功
        invoice.status = 1;
        invoice.invoiceCode = response.data.data.invoice_code;
        invoice.invoiceNumber = response.data.data.invoice_number;
        invoice.pdfUrl = response.data.data.pdf_url;
        invoice.issuedAt = new Date();

        // 如果有邮箱,发送发票
        if (invoice.email) {
          await this.sendInvoiceEmail(invoice);
        }
      } else {
        // 开具失败
        invoice.status = 3;
        invoice.errorMsg = response.data.message;
      }

      await this.invoiceRepository.save(invoice);
    } catch (error) {
      this.logger.error(`调用发票服务失败: ${error.message}`, error.stack);
      invoice.status = 3;
      invoice.errorMsg = error.message;
      await this.invoiceRepository.save(invoice);
    }
  }

  /**
   * 发送发票到邮箱
   */
  private async sendInvoiceEmail(invoice: Invoice): Promise<void> {
    try {
      // 这里是示例代码,实际需要集成邮件发送服务
      await axios.post(
        `${this.invoiceApiUrl}/api/invoice/send-email`,
        {
          invoice_no: invoice.invoiceNo,
          email: invoice.email,
          pdf_url: invoice.pdfUrl,
        },
        {
          headers: {
            'X-API-Key': this.invoiceApiKey,
            'X-API-Secret': this.invoiceApiSecret,
          },
        },
      );

      invoice.status = 2;
      invoice.sentAt = new Date();
      await this.invoiceRepository.save(invoice);
    } catch (error) {
      this.logger.error(`发送发票邮件失败: ${error.message}`, error.stack);
    }
  }

  /**
   * 查询发票
   */
  async getInvoice(invoiceNo: string): Promise<Invoice> {
    const invoice = await this.invoiceRepository.findOne({
      where: { invoiceNo },
    });

    if (!invoice) {
      throw new Error('发票不存在');
    }

    return invoice;
  }

  /**
   * 根据订单号查询发票
   */
  async getInvoiceByOrderNo(orderNo: string): Promise<Invoice> {
    const invoice = await this.invoiceRepository.findOne({
      where: { orderNo },
    });

    return invoice;
  }
}
