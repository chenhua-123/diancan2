import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { MerchantStore } from './merchant-store.entity';
import { Order } from './order.entity';

@Entity('merchants')
export class Merchant {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Column({ length: 32, unique: true })
  merchantNo: string;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 50, nullable: true })
  legalPerson: string;

  @Column({ length: 50, nullable: true })
  businessLicense: string;

  @Column({ length: 50 })
  contactName: string;

  @Column({ length: 20 })
  contactPhone: string;

  @Column({ length: 100, nullable: true })
  contactEmail: string;

  @Column({ length: 50, nullable: true })
  province: string;

  @Column({ length: 50, nullable: true })
  city: string;

  @Column({ length: 50, nullable: true })
  district: string;

  @Column({ length: 200, nullable: true })
  address: string;

  @Column({ length: 255, nullable: true })
  logo: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'tinyint', default: 1 })
  status: number;

  @Column({ type: 'tinyint', default: 0 })
  subscriptionStatus: number;

  @Column({ type: 'datetime', nullable: true })
  subscriptionExpireAt: Date;

  @Column({ type: 'datetime', nullable: true })
  trialExpireAt: Date;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  commissionRate: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  serviceFeeRate: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => MerchantStore, (store) => store.merchant)
  stores: MerchantStore[];

  @OneToMany(() => Order, (order) => order.merchant)
  orders: Order[];
}
