import {
  Controller, Post, Delete, Body, Param, UseGuards,
  UseInterceptors, UploadedFile, UploadedFiles, Version,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import { UploadsService } from './uploads.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/roles.guard';

const multerMemoryStorage = { storage: memoryStorage() };

@ApiTags('uploads')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('uploads')
@Version('1')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Post('image')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', multerMemoryStorage))
  async uploadImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file provided');
    return this.uploadsService.uploadImage(file);
  }

  @Post('images')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('files', 20, multerMemoryStorage))
  async uploadImages(@UploadedFiles() files: Express.Multer.File[]) {
    if (!files?.length) throw new BadRequestException('No files provided');
    if (files.length > 20) throw new BadRequestException('Maximum 20 images at once');
    return this.uploadsService.uploadMultipleImages(files);
  }

  @Post('product-file')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage(), limits: { fileSize: 500 * 1024 * 1024 } }))
  async uploadProductFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file provided');
    return this.uploadsService.uploadProductFile(file);
  }

  @Post('presign')
  async getPresignedUrl(
    @Body('fileName') fileName: string,
    @Body('contentType') contentType: string,
    @Body('folder') folder?: string,
  ) {
    if (!fileName || !contentType) {
      throw new BadRequestException('fileName and contentType are required');
    }
    return this.uploadsService.getPresignedUploadUrl(fileName, contentType, folder);
  }

  @Post('presign/download')
  async getDownloadUrl(@Body('key') key: string) {
    if (!key) throw new BadRequestException('key is required');
    const url = await this.uploadsService.getPresignedDownloadUrl(key);
    return { url };
  }

  @Delete(':key')
  async deleteFile(@Param('key') key: string) {
    await this.uploadsService.deleteFile(decodeURIComponent(key));
    return { message: 'File deleted' };
  }
}
