import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  ManyToMany,
  JoinTable,
  JoinColumn,
  Index,
} from 'typeorm';
import { Category } from '../categories/category.entity';
import { Review } from './review.entity';
import { OrderItem } from '../orders/order-item.entity';

export enum ProductType {
  PREMADE = 'premade',
  CUSTOM = 'custom',
  PLUGIN = 'plugin',
  MAP = 'map',
  TEXTURE_PACK = 'texture_pack',
  SERVICE = 'service',
}

export enum ProductStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SOLD_OUT = 'sold_out',
}

export enum ServerVersion {
  JAVA_1_20 = 'java_1.20',
  JAVA_1_19 = 'java_1.19',
  JAVA_1_18 = 'java_1.18',
  BEDROCK = 'bedrock',
  BOTH = 'both',
}

@Entity('products')
@Index(['status', 'type'])
@Index(['price'])
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index()
  title: string;

  @Column({ unique: true })
  slug: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text', nullable: true })
  shortDescription: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  salePrice: number;

  @Column({ default: false })
  isOnSale: boolean;

  @Column({
    type: 'enum',
    enum: ProductType,
    default: ProductType.PREMADE,
  })
  type: ProductType;

  @Column({
    type: 'enum',
    enum: ProductStatus,
    default: ProductStatus.DRAFT,
  })
  status: ProductStatus;

  @Column({
    type: 'enum',
    enum: ServerVersion,
    default: ServerVersion.JAVA_1_20,
  })
  serverVersion: ServerVersion;

  // Images - at least 5 required
  @Column({ type: 'jsonb', default: [] })
  images: {
    url: string;
    key: string;
    alt: string;
    isPrimary: boolean;
    order: number;
  }[];

  // Main downloadable file
  @Column({ nullable: true })
  fileUrl: string;

  @Column({ nullable: true })
  fileKey: string;

  @Column({ nullable: true })
  fileName: string;

  @Column({ nullable: true, type: 'bigint' })
  fileSize: number;

  // Technical specs
  @Column({ type: 'jsonb', nullable: true, default: {} })
  specifications: {
    players?: string;
    ram?: string;
    plugins?: string[];
    features?: string[];
    requirements?: string[];
    setup?: string;
    support?: string;
  };

  // Tags for search
  @Column({ type: 'text', array: true, default: [] })
  tags: string[];

  // SEO
  @Column({ nullable: true })
  metaTitle: string;

  @Column({ nullable: true })
  metaDescription: string;

  // Stats
  @Column({ default: 0 })
  viewCount: number;

  @Column({ default: 0 })
  salesCount: number;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  averageRating: number;

  @Column({ default: 0 })
  reviewCount: number;

  @Column({ default: false })
  isFeatured: boolean;

  @Column({ default: 0 })
  sortOrder: number;

  // Relations
  @ManyToOne(() => Category, (category) => category.products, { eager: true })
  @JoinColumn()
  category: Category;

  @Column({ nullable: true })
  categoryId: string;

  @OneToMany(() => Review, (review) => review.product, { cascade: true })
  reviews: Review[];

  @OneToMany(() => OrderItem, (orderItem) => orderItem.product)
  orderItems: OrderItem[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  get primaryImage(): string {
    const primary = this.images?.find((img) => img.isPrimary);
    return primary?.url || this.images?.[0]?.url || null;
  }

  get effectivePrice(): number {
    return this.isOnSale && this.salePrice ? this.salePrice : this.price;
  }
}
