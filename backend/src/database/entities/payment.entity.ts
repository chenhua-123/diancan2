import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Column({ length: 32, unique: true })
  paymentNo: string;

  @Column({ length: 32 })
  orderNo: string;

  @Column({ type: 'bigint', unsigned: true })
  merchantId: number;

  @Column({ type: 'bigint', unsigned: true })
  customerId: number;

  @Column({ length: 20 })
  paymentMethod: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ length: 10, default: 'CNY' })
  currency: string;

  @Column({ length: 100, nullable: true })
  transactionId: string;

  @Column({ type: 'tinyint', default: 0 })
  status: number;

  @Column({ type: 'datetime', nullable: true })
  paidAt: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  refundAmount: number;

  @Column({ type: 'datetime', nullable: true })
  refundAt: Date;

  @Column({ length: 200, nullable: true })
  refundReason: string;

  @Column({ type: 'json', nullable: true })
  callbackData: any;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
