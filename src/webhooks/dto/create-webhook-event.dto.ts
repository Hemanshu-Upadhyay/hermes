import { IsString, IsUrl, IsObject, IsNotEmpty } from 'class-validator';

export class CreateWebhookEventDto {
  @IsUrl()
  @IsNotEmpty()
  url: string;

  @IsString()
  @IsNotEmpty()
  eventType: string;

  @IsObject()
  @IsNotEmpty()
  payload: Record<string, any>;
}

