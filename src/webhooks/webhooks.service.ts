import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { CreateWebhookEventDto } from './dto/create-webhook-event.dto';

@Injectable()
export class WebhooksService {
  constructor(@InjectQueue('webhooks') private readonly webhooksQueue: Queue) {}

  async queueWebhook(createWebhookEventDto: CreateWebhookEventDto) {
    await this.webhooksQueue.add('send-webhook', createWebhookEventDto, {
      attempts: 10,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
      removeOnComplete: true,
      removeOnFail: false,
    });
  }
}
