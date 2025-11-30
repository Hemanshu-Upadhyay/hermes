import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import axios from 'axios';
import { CreateWebhookEventDto } from './dto/create-webhook-event.dto';

@Processor('webhooks')
export class WebhookProcessor extends WorkerHost {
  private readonly logger = new Logger(WebhookProcessor.name);

  async process(job: Job<CreateWebhookEventDto>): Promise<any> {
    const { url, payload, eventType } = job.data;
    
    this.logger.log(
      `Processing webhook for event: ${eventType} to ${url} (Attempt ${job.attemptsMade} of ${job.opts.attempts})`,
    );

    try {
      const response = await axios.post(url, payload, {
        headers: {
          'Content-Type': 'application/json',
          'X-Event-Type': eventType,
        },
        timeout: 5000,
      });

      this.logger.log(
        `Webhook delivered successfully to ${url}. Status: ${response.status}`,
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        `Failed to deliver webhook to ${url}. Error: ${error.message}`,
      );
      throw error;
    }
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job) {
    this.logger.log(`Job ${job.id} completed successfully.`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job, error: Error) {
    this.logger.warn(
      `Job ${job.id} failed (Attempt ${job.attemptsMade} of ${job.opts.attempts}). Error: ${error.message}`,
    );

    if (job.attemptsMade >= (job.opts.attempts || 0)) {
      this.logger.error(
        `Job ${job.id} has failed all ${job.opts.attempts} attempts. Moving to Dead Letter Queue.`,
      );
    }
  }
}
