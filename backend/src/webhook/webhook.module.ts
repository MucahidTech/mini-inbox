import { Module } from '@nestjs/common';
import { WebhookController } from './webhook.controller';
import { MessageModule } from '../message/message.module';

@Module({
  imports: [MessageModule],
  controllers: [WebhookController],
})
export class WebhookModule {}
