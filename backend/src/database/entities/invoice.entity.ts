import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('invoices')
export class Invoice {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Column({ length: 32, unique: true })
  invoiceNo: string;

  @Column({ length: 32 })
  orderNo: string;

  @Column({ type: 'bigint', unsigned: true })
  merchantId: number;

  @Column({ type: 'bigint', unsigned: true })
  customerId: number;

  @Column({ type: 'tinyint', default: 1 })
  invoiceType: number;

  @Column({ type: 'tinyint', default: 1 })
  titleType: number;

  @Column({ length: 200 })
  title: string;

  @Column({ length: 50, nullable: true })
  taxNo: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  taxAmount: number;

  @Column({ length: 100, nullable: true })
  email: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ length: 255, nullable: true })
  pdfUrl: string;

  @Column({ length: 50, nullable: true })
  invoiceCode: string;

  @Column({ length: 50, nullable: true })
  invoiceNumber: string;

  @Column({ type: 'tinyint', default: 0 })
  status: number;

  @Column({ type: 'datetime', nullable: true })
  issuedAt: Date;

  @Column({ type: 'datetime', nullable: true })
  sentAt: Date;

  @Column({ length: 500, nullable: true })
  errorMsg: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
