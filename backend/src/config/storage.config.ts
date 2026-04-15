import { registerAs } from '@nestjs/config';

export default registerAs('storage', () => ({
  region: process.env.AWS_REGION || 'us-east-1',
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  bucket: process.env.AWS_S3_BUCKET || 'minecraft-marketplace-assets',
  cloudfrontUrl: process.env.AWS_CLOUDFRONT_URL,
  maxFileSize: 500 * 1024 * 1024, // 500MB
  allowedImageTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  allowedFileTypes: ['application/zip', 'application/x-zip-compressed', 'application/octet-stream'],
}));
