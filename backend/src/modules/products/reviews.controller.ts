import { Controller, Post, Body, Param, UseGuards, Version } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { IsNumber, IsString, IsOptional, Min, Max } from 'class-validator';
import { ProductsService } from './products.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

class CreateReviewDto {
  @IsNumber() @Min(1) @Max(5) rating: number;
  @IsOptional() @IsString() title?: string;
  @IsString() content: string;
}

@ApiTags('reviews')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('products/:productId/reviews')
@Version('1')
export class ReviewsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  async create(
    @Param('productId') productId: string,
    @CurrentUser() user: any,
    @Body() dto: CreateReviewDto,
  ) {
    return this.productsService.createReview(productId, user.id, dto);
  }
}
