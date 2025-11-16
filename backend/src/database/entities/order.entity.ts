import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Merchant } from './merchant.entity';
import { MerchantStore } from './merchant-store.entity';
import { Customer } from './customer.entity';
import { OrderItem } from './order-item.entity';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Column({ length: 32, unique: true })
  orderNo: string;

  @Column({ type: 'bigint', unsigned: true })
  merchantId: number;

  @Column({ type: 'bigint', unsigned: true })
  storeId: number;

  @Column({ type: 'bigint', unsigned: true, nullable: true })
  tableId: number;

  @Column({ type: 'bigint', unsigned: true })
  customerId: number;

  @Column({ type: 'tinyint', default: 1 })
  orderType: number;

  @Column({ type: 'int', nullable: true })
  peopleCount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  totalAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  discountAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  serviceFee: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  commissionFee: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  actualAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  merchantIncome: number;

  @Column({ length: 500, nullable: true })
  remark: string;

  @Column({ type: 'tinyint', default: 1 })
  status: number;

  @Column({ type: 'tinyint', default: 0 })
  paymentStatus: number;

  @Column({ length: 20, nullable: true })
  paymentMethod: string;

  @Column({ type: 'datetime', nullable: true })
  paymentTime: Date;

  @Column({ length: 200, nullable: true })
  cancelReason: string;

  @Column({ type: 'datetime', nullable: true })
  cancelTime: Date;

  @Column({ type: 'datetime', nullable: true })
  completeTime: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Merchant, (merchant) => merchant.orders)
  @JoinColumn({ name: 'merchantId' })
  merchant: Merchant;

  @ManyToOne(() => MerchantStore)
  @JoinColumn({ name: 'storeId' })
  store: MerchantStore;

  @ManyToOne(() => Customer)
  @JoinColumn({ name: 'customerId' })
  customer: Customer;

  @OneToMany(() => OrderItem, (item) => item.order)
  items: OrderItem[];
}
