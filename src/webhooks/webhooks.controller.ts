import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { WebhooksService } from './webhooks.service';
import { CreateWebhookEventDto } from './dto/create-webhook-event.dto';

@Controller('webhooks')
export class WebhooksController {
  constructor(private readonly webhooksService: WebhooksService) {}

  @Post('events')
  @HttpCode(HttpStatus.ACCEPTED)
  async receiveEvent(@Body() createWebhookEventDto: CreateWebhookEventDto) {
    await this.webhooksService.queueWebhook(createWebhookEventDto);
    return { status: 'accepted', message: 'Event queued for delivery' };
  }
}
