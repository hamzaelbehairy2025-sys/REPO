import {
  IsString, IsNumber, IsEnum, IsOptional, IsBoolean,
  IsArray, Min, MaxLength, MinLength, ArrayMinSize, ValidateNested, IsUrl,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { ProductType, ProductStatus, ServerVersion } from '../product.entity';

class ProductImageDto {
  @IsString() url: string;
  @IsString() key: string;
  @IsOptional() @IsString() alt?: string;
  @IsOptional() @IsBoolean() isPrimary?: boolean;
  @IsOptional() @IsNumber() order?: number;
}

export class CreateProductDto {
  @ApiProperty() @IsString() @MinLength(3) @MaxLength(120)
  title: string;

  @ApiProperty() @IsString() @MinLength(20)
  description: string;

  @ApiProperty() @IsOptional() @IsString() @MaxLength(300)
  shortDescription?: string;

  @ApiProperty() @IsNumber() @Min(0)
  @Transform(({ value }) => parseFloat(value))
  price: number;

  @ApiProperty({ required: false }) @IsOptional() @IsNumber() @Min(0)
  @Transform(({ value }) => value ? parseFloat(value) : undefined)
  salePrice?: number;

  @ApiProperty({ required: false }) @IsOptional() @IsBoolean()
  isOnSale?: boolean;

  @ApiProperty({ enum: ProductType })
  @IsEnum(ProductType)
  type: ProductType;

  @ApiProperty({ enum: ProductStatus, required: false })
  @IsOptional() @IsEnum(ProductStatus)
  status?: ProductStatus;

  @ApiProperty({ enum: ServerVersion, required: false })
  @IsOptional() @IsEnum(ServerVersion)
  serverVersion?: ServerVersion;

  @ApiProperty({ type: [ProductImageDto] })
  @IsArray()
  @ArrayMinSize(5, { message: 'At least 5 images are required' })
  @ValidateNested({ each: true })
  @Type(() => ProductImageDto)
  images: ProductImageDto[];

  @ApiProperty({ required: false }) @IsOptional() @IsString()
  fileUrl?: string;

  @ApiProperty({ required: false }) @IsOptional() @IsString()
  fileKey?: string;

  @ApiProperty({ required: false }) @IsOptional() @IsString()
  fileName?: string;

  @ApiProperty({ required: false }) @IsOptional() @IsNumber()
  fileSize?: number;

  @ApiProperty({ required: false }) @IsOptional()
  specifications?: Record<string, any>;

  @ApiProperty({ required: false }) @IsOptional() @IsArray() @IsString({ each: true })
  tags?: string[];

  @ApiProperty({ required: false }) @IsOptional() @IsString()
  categoryId?: string;

  @ApiProperty({ required: false }) @IsOptional() @IsBoolean()
  isFeatured?: boolean;

  @ApiProperty({ required: false }) @IsOptional() @IsString()
  metaTitle?: string;

  @ApiProperty({ required: false }) @IsOptional() @IsString()
  metaDescription?: string;
}
