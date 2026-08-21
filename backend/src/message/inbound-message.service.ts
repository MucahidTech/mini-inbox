import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CustomerService } from '../customer/customer.service';
import { ConversationService } from '../conversation/conversation.service';
import { LLMProviderFactory } from '../llm/llm-provider.factory';
import { TenantContext } from '../tenant/tenant-context';
import { MessageSender } from '@prisma/client';

export interface ProcessInboundMessageDto {
  tenantId: string;
  from: string;
  text: string;
  externalId?: string | null;
  customerName?: string;
}

/**
 * InboundMessageService processes incoming customer messages.
 *
 * Flow:
 * 1. Wraps execution in TenantContext.runWithTenant for isolation.
 * 2. Fetches tenant details (system prompt + knowledge base).
 * 3. Finds or creates Customer.
 * 4. Finds or creates Conversation.
 * 5. Stores the incoming message (sender: CUSTOMER).
 * 6. Generates AI reply via LLMProvider.
 * 7. Stores the AI reply (sender: AI).
 */
@Injectable()
export class InboundMessageService {
  private readonly logger = new Logger(InboundMessageService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly customerService: CustomerService,
    private readonly conversationService: ConversationService,
    private readonly llmFactory: LLMProviderFactory,
  ) {}

  async processInboundMessage(dto: ProcessInboundMessageDto) {
    return TenantContext.runWithTenant(dto.tenantId, async () => {
      this.logger.log(
        `[Inbound] tenant=${dto.tenantId} from=${dto.from} text="${dto.text.slice(0, 50)}..."`,
      );

      // 1. Fetch Tenant details (system prompt + knowledge base)
      const tenant = await this.prisma.tenant.findUnique({
        where: { id: dto.tenantId },
        include: { knowledgeBaseEntries: true },
      });

      if (!tenant) {
        throw new Error(`Tenant with ID '${dto.tenantId}' not found.`);
      }

      // 2. Find or create Customer
      const customer = await this.customerService.findOrCreateCustomer(
        dto.from,
        dto.externalId,
        dto.customerName,
      );

      // 3. Find or create Conversation
      const conversation =
        await this.conversationService.findOrCreateConversation(
          customer.id,
          dto.from,
        );

      // 4. Store incoming Customer message
      const userMessage = await this.prisma.tenantExt.message.create({
        data: {
          tenantId: dto.tenantId,
          conversationId: conversation.id,
          sender: MessageSender.CUSTOMER,
          content: dto.text,
        },
      });

      this.logger.log(`[Inbound] Stored CUSTOMER message id=${userMessage.id}`);

      // 5. Prepare knowledge base context
      const kbContext = tenant.knowledgeBaseEntries
        .map((entry) => `[${entry.title}]: ${entry.content}`)
        .join('\n');

      // 6. Generate AI reply
      const llmProvider = this.llmFactory.getProvider();
      const aiReplyText = await llmProvider.generateReply(
        tenant.systemPrompt,
        kbContext,
        dto.text,
      );

      // 7. Store AI reply
      const assistantMessage = await this.prisma.tenantExt.message.create({
        data: {
          tenantId: dto.tenantId,
          conversationId: conversation.id,
          sender: MessageSender.AI,
          content: aiReplyText,
        },
      });

      this.logger.log(`[Inbound] Stored AI message id=${assistantMessage.id}`);

      return {
        customer,
        conversation,
        userMessage,
        assistantMessage,
      };
    });
  }
}
