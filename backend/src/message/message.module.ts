import { Module } from '@nestjs/common';
import { InboundMessageService } from './inbound-message.service';
import { AutoReplyService } from './auto-reply.service';
import { CustomerModule } from '../customer/customer.module';
import { ConversationModule } from '../conversation/conversation.module';
import { LLMModule } from '../llm/llm.module';

@Module({
  imports: [CustomerModule, ConversationModule, LLMModule],
  providers: [InboundMessageService, AutoReplyService],
  exports: [InboundMessageService, AutoReplyService],
})
export class MessageModule {}
