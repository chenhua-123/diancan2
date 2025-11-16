import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { MenuCategory } from './menu-category.entity';

@Entity('menu_items')
export class MenuItem {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Column({ type: 'bigint', unsigned: true })
  merchantId: number;

  @Column({ type: 'bigint', unsigned: true, nullable: true })
  storeId: number;

  @Column({ type: 'bigint', unsigned: true })
  categoryId: number;

  @Column({ length: 32, unique: true })
  itemNo: string;

  @Column({ length: 100 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ length: 255, nullable: true })
  image: string;

  @Column({ type: 'json', nullable: true })
  images: string[];

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  originalPrice: number;

  @Column({ length: 20, default: '份' })
  unit: string;

  @Column({ type: 'int', nullable: true })
  stock: number;

  @Column({ type: 'int', nullable: true })
  dailyStock: number;

  @Column({ type: 'int', default: 0 })
  soldCount: number;

  @Column({ type: 'json', nullable: true })
  tags: string[];

  @Column({ type: 'json', nullable: true })
  specifications: any[];

  @Column({ type: 'tinyint', default: 0 })
  isRecommended: number;

  @Column({ type: 'int', default: 0 })
  sortOrder: number;

  @Column({ type: 'tinyint', default: 1 })
  status: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => MenuCategory)
  @JoinColumn({ name: 'categoryId' })
  category: MenuCategory;
}
