import { Module } from '@nestjs/common';
import { InboundMessageService } from './inbound-message.service';
import { CustomerModule } from '../customer/customer.module';
import { ConversationModule } from '../conversation/conversation.module';
import { LLMModule } from '../llm/llm.module';

@Module({
  imports: [CustomerModule, ConversationModule, LLMModule],
  providers: [InboundMessageService],
  exports: [InboundMessageService],
})
export class MessageModule {}
