import { IsOptional, IsString, IsEnum, IsNumber, IsBoolean, Min } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ProductType, ProductStatus } from '../product.entity';

export class ProductQueryDto {
  @IsOptional() @Type(() => Number) @IsNumber() @Min(1) page?: number = 1;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(1) limit?: number = 12;
  @IsOptional() @IsString() search?: string;
  @IsOptional() @IsEnum(ProductType) type?: ProductType;
  @IsOptional() @IsEnum(ProductStatus) status?: ProductStatus;
  @IsOptional() @IsString() categoryId?: string;
  @IsOptional() @Type(() => Number) @IsNumber() minPrice?: number;
  @IsOptional() @Type(() => Number) @IsNumber() maxPrice?: number;
  @IsOptional() @IsString() sortBy?: string;
  @IsOptional() @IsString() sortOrder?: 'ASC' | 'DESC';
  @IsOptional() @Transform(({ value }) => value === 'true') @IsBoolean() featured?: boolean;
  @IsOptional() @Transform(({ value }) => Array.isArray(value) ? value : [value]) tags?: string[];
}
