import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Product, ProductStatus, ProductType } from './product.entity';
import { Review } from './review.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductQueryDto } from './dto/product-query.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
  ) {}

  async create(dto: CreateProductDto): Promise<Product> {
    if (!dto.images || dto.images.length < 5) {
      throw new BadRequestException('At least 5 images are required');
    }

    const slug = await this.generateSlug(dto.title);
    const product = this.productRepository.create({ ...dto, slug });
    return this.productRepository.save(product);
  }

  async findAll(query: ProductQueryDto) {
    const {
      page = 1,
      limit = 12,
      search,
      type,
      status = ProductStatus.ACTIVE,
      categoryId,
      minPrice,
      maxPrice,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
      featured,
      tags,
    } = query;

    const qb = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category');

    // Status filter (public only sees active)
    if (status) qb.andWhere('product.status = :status', { status });

    // Search
    if (search) {
      qb.andWhere(
        `(product.title ILIKE :search OR product.description ILIKE :search OR :searchTag = ANY(product.tags))`,
        { search: `%${search}%`, searchTag: search.toLowerCase() },
      );
    }

    // Filters
    if (type) qb.andWhere('product.type = :type', { type });
    if (categoryId) qb.andWhere('product.categoryId = :categoryId', { categoryId });
    if (minPrice) qb.andWhere('product.price >= :minPrice', { minPrice });
    if (maxPrice) qb.andWhere('product.price <= :maxPrice', { maxPrice });
    if (featured !== undefined) qb.andWhere('product.isFeatured = :featured', { featured });
    if (tags?.length) {
      qb.andWhere('product.tags && :tags', { tags });
    }

    // Sorting
    const allowedSorts = ['createdAt', 'price', 'salesCount', 'averageRating', 'viewCount', 'title'];
    const sortField = allowedSorts.includes(sortBy) ? sortBy : 'createdAt';
    qb.orderBy(`product.${sortField}`, sortOrder as 'ASC' | 'DESC');

    qb.skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();
    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(idOrSlug: string): Promise<Product> {
    const qb = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.reviews', 'reviews')
      .leftJoinAndSelect('reviews.user', 'reviewer')
      .where('product.id = :id OR product.slug = :slug', {
        id: idOrSlug,
        slug: idOrSlug,
      });

    const product = await qb.getOne();
    if (!product) throw new NotFoundException('Product not found');

    // Increment view count
    await this.productRepository.increment({ id: product.id }, 'viewCount', 1);

    return product;
  }

  async findFeatured(limit = 8): Promise<Product[]> {
    return this.productRepository.find({
      where: { isFeatured: true, status: ProductStatus.ACTIVE },
      order: { sortOrder: 'ASC', createdAt: 'DESC' },
      take: limit,
    });
  }

  async findRelated(productId: string, limit = 4): Promise<Product[]> {
    const product = await this.findOne(productId);
    return this.productRepository
      .createQueryBuilder('p')
      .where('p.id != :id', { id: productId })
      .andWhere('p.status = :status', { status: ProductStatus.ACTIVE })
      .andWhere('(p.categoryId = :catId OR p.type = :type)', {
        catId: product.categoryId,
        type: product.type,
      })
      .orderBy('p.salesCount', 'DESC')
      .take(limit)
      .getMany();
  }

  async update(id: string, dto: UpdateProductDto): Promise<Product> {
    const product = await this.productRepository.findOne({ where: { id } });
    if (!product) throw new NotFoundException('Product not found');

    if (dto.images && dto.images.length < 5) {
      throw new BadRequestException('At least 5 images are required');
    }

    if (dto.title && dto.title !== product.title) {
      dto['slug'] = await this.generateSlug(dto.title);
    }

    Object.assign(product, dto);
    return this.productRepository.save(product);
  }

  async remove(id: string): Promise<void> {
    const product = await this.productRepository.findOne({ where: { id } });
    if (!product) throw new NotFoundException('Product not found');
    await this.productRepository.remove(product);
  }

  async toggleFeatured(id: string): Promise<Product> {
    const product = await this.productRepository.findOne({ where: { id } });
    if (!product) throw new NotFoundException('Product not found');
    product.isFeatured = !product.isFeatured;
    return this.productRepository.save(product);
  }

  async updateStatus(id: string, status: ProductStatus): Promise<Product> {
    await this.productRepository.update(id, { status });
    return this.findOne(id);
  }

  async createReview(
    productId: string,
    userId: string,
    data: { rating: number; title?: string; content: string },
  ): Promise<Review> {
    // Check not already reviewed
    const existing = await this.reviewRepository.findOne({
      where: { productId, userId },
    });
    if (existing) throw new BadRequestException('You already reviewed this product');

    const review = this.reviewRepository.create({
      ...data,
      productId,
      userId,
      isApproved: true,
    });
    const saved = await this.reviewRepository.save(review);

    // Update product rating
    await this.updateProductRating(productId);
    return saved;
  }

  async getStats() {
    const total = await this.productRepository.count();
    const active = await this.productRepository.count({ where: { status: ProductStatus.ACTIVE } });
    const totalRevenue = await this.productRepository
      .createQueryBuilder('p')
      .select('SUM(p.price * p.salesCount)', 'revenue')
      .getRawOne();
    const topProducts = await this.productRepository.find({
      order: { salesCount: 'DESC' },
      take: 5,
    });
    return { total, active, totalRevenue: totalRevenue.revenue || 0, topProducts };
  }

  private async updateProductRating(productId: string) {
    const result = await this.reviewRepository
      .createQueryBuilder('r')
      .select('AVG(r.rating)', 'avg')
      .addSelect('COUNT(r.id)', 'count')
      .where('r.productId = :productId AND r.isApproved = true', { productId })
      .getRawOne();

    await this.productRepository.update(productId, {
      averageRating: parseFloat(result.avg) || 0,
      reviewCount: parseInt(result.count) || 0,
    });
  }

  private async generateSlug(title: string): Promise<string> {
    const base = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    let slug = base;
    let count = 0;
    while (await this.productRepository.findOne({ where: { slug } })) {
      count++;
      slug = `${base}-${count}`;
    }
    return slug;
  }
}
