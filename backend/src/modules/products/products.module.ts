import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './product.entity';
import { Review } from './review.entity';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { ReviewsController } from './reviews.controller';
import { UploadsModule } from '../uploads/uploads.module';

@Module({
  imports: [TypeOrmModule.forFeature([Product, Review]), UploadsModule],
  providers: [ProductsService],
  controllers: [ProductsController, ReviewsController],
  exports: [ProductsService],
})
export class ProductsModule {}
