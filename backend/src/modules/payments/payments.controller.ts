import {
  Controller, Post, Get, Body, Param, Headers, Req,
  UseGuards, Version, RawBodyRequest, HttpCode,
} from '@nestjs/common';
import { Request } from 'express';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { IsArray, IsString, IsNumber, ValidateNested, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';

class CartItemDto {
  @IsString() productId: string;
  @IsNumber() @Min(1) quantity: number;
}

class CreateCheckoutDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CartItemDto)
  items: CartItemDto[];
}

@ApiTags('payments')
@Controller('payments')
@Version('1')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get('config')
  @Public()
  getConfig() {
    return { publishableKey: this.paymentsService.getPublishableKey() };
  }

  @Post('checkout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  async createCheckout(
    @Body() dto: CreateCheckoutDto,
    @CurrentUser() user: any,
  ) {
    return this.paymentsService.createCheckoutSession(user.id, dto.items, user.email);
  }

  @Get('session/:sessionId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  async getSession(@Param('sessionId') sessionId: string) {
    return this.paymentsService.getCheckoutSession(sessionId);
  }

  // Stripe sends raw body — must be handled before JSON parsing
  @Public()
  @Post('webhook')
  @HttpCode(200)
  async handleWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('stripe-signature') signature: string,
  ) {
    await this.paymentsService.handleWebhook(req.rawBody, signature);
    return { received: true };
  }

  @Post(':orderId/refund')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth('JWT-auth')
  async refund(
    @Param('orderId') orderId: string,
    @Body('paymentIntentId') paymentIntentId: string,
    @Body('amount') amount?: number,
  ) {
    return this.paymentsService.createRefund(paymentIntentId, amount);
  }
}
