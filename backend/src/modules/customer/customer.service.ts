import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from '@/database/entities/customer.entity';

@Injectable()
export class CustomerService {
  constructor(
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
  ) {}

  async findOrCreateByOpenid(openid: string, data?: Partial<Customer>): Promise<Customer> {
    let customer = await this.customerRepository.findOne({ where: { openid } });

    if (!customer) {
      customer = this.customerRepository.create({
        openid,
        ...data,
      });
      await this.customerRepository.save(customer);
    }

    return customer;
  }
}
