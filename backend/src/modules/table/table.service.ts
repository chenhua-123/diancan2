import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Table } from '@/database/entities/table.entity';
import * as QRCode from 'qrcode';

@Injectable()
export class TableService {
  constructor(
    @InjectRepository(Table)
    private tableRepository: Repository<Table>,
  ) {}

  async createTable(data: Partial<Table>): Promise<Table> {
    const table = this.tableRepository.create(data);
    const saved = await this.tableRepository.save(table);

    // 生成二维码
    const qrCodeUrl = await this.generateQRCode(saved.id);
    saved.qrCode = qrCodeUrl;
    return this.tableRepository.save(saved);
  }

  async getTablesByStore(storeId: number): Promise<Table[]> {
    return this.tableRepository.find({
      where: { storeId },
      order: { sortOrder: 'ASC' },
    });
  }

  private async generateQRCode(tableId: number): Promise<string> {
    const url = `https://yourdomain.com/order?tableId=${tableId}`;
    return QRCode.toDataURL(url);
  }
}
