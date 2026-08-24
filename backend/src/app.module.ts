import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { LLMModule } from './llm/llm.module';
import { CustomerModule } from './customer/customer.module';
import { ConversationModule } from './conversation/conversation.module';
import { MessageModule } from './message/message.module';
import { TenantModule } from './tenant/tenant.module';
import { WebhookModule } from './webhook/webhook.module';

@Module({
  imports: [
    PrismaModule,
    LLMModule,
    CustomerModule,
    ConversationModule,
    MessageModule,
    TenantModule,
    WebhookModule,
  ],
})
export class AppModule {}
