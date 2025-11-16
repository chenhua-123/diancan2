import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { MerchantStore } from './merchant-store.entity';

@Entity('tables')
export class Table {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Column({ type: 'bigint', unsigned: true })
  merchantId: number;

  @Column({ type: 'bigint', unsigned: true })
  storeId: number;

  @Column({ length: 32 })
  tableNo: string;

  @Column({ length: 50 })
  tableName: string;

  @Column({ length: 255, nullable: true })
  qrCode: string;

  @Column({ type: 'int', default: 4 })
  seats: number;

  @Column({ length: 50, nullable: true })
  area: string;

  @Column({ type: 'tinyint', default: 1 })
  status: number;

  @Column({ type: 'int', default: 0 })
  sortOrder: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => MerchantStore, (store) => store.tables)
  @JoinColumn({ name: 'storeId' })
  store: MerchantStore;
}
