import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Merchant } from '@/database/entities/merchant.entity';
import { MerchantStore } from '@/database/entities/merchant-store.entity';
import { GeneratorUtil } from '@/common/utils/generator.util';

@Injectable()
export class MerchantService {
  constructor(
    @InjectRepository(Merchant)
    private merchantRepository: Repository<Merchant>,
    @InjectRepository(MerchantStore)
    private storeRepository: Repository<MerchantStore>,
  ) {}

  async createMerchant(data: Partial<Merchant>): Promise<Merchant> {
    const merchantNo = GeneratorUtil.generateMerchantNo();
    const merchant = this.merchantRepository.create({
      ...data,
      merchantNo,
    });
    return this.merchantRepository.save(merchant);
  }

  async getMerchant(id: number): Promise<Merchant> {
    return this.merchantRepository.findOne({ where: { id } });
  }

  async createStore(data: Partial<MerchantStore>): Promise<MerchantStore> {
    const storeNo = GeneratorUtil.generateStoreNo(data.merchantId);
    const store = this.storeRepository.create({
      ...data,
      storeNo,
    });
    return this.storeRepository.save(store);
  }
}
