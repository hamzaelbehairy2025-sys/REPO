import { Controller, Get, Version } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AppService } from './app.service';
import { Public } from './common/decorators/public.decorator';

@ApiTags('health')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Public()
  @Get('health')
  @Version('1')
  @ApiOperation({ summary: 'Health check' })
  health() {
    return this.appService.health();
  }

  @Public()
  @Get()
  @Version('1')
  root() {
    return { message: 'Minecraft Marketplace API', version: '1.0.0' };
  }
}
