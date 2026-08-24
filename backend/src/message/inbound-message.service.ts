import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CustomerService } from '../customer/customer.service';
import { ConversationService } from '../conversation/conversation.service';
import { TenantContext } from '../tenant/tenant-context';
import { AutoReplyService } from './auto-reply.service';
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
 * 2. Finds or creates Customer.
 * 3. Finds or creates Conversation.
 * 4. Stores the incoming message (sender: CUSTOMER).
 * 5. Delegates AI reply to AutoReplyService (separate concern).
 */
@Injectable()
export class InboundMessageService {
  private readonly logger = new Logger(InboundMessageService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly customerService: CustomerService,
    private readonly conversationService: ConversationService,
    private readonly autoReplyService: AutoReplyService,
  ) {}

  async processInboundMessage(dto: ProcessInboundMessageDto) {
    return TenantContext.runWithTenant(dto.tenantId, async () => {
      this.logger.log(
        `[Inbound] tenant=${dto.tenantId} from=${dto.from} text="${dto.text.slice(0, 50)}..."`,
      );

      // 1. Find or create Customer
      const customer = await this.customerService.findOrCreateCustomer(
        dto.from,
        dto.externalId,
        dto.customerName,
      );

      // 2. Find or create Conversation
      const conversation =
        await this.conversationService.findOrCreateConversation(
          dto.tenantId,
          customer.id,
          dto.from,
        );

      if (dto.externalId) {
        const existingMessage = await this.prisma.tenantExt.message.findFirst({
          where: {
            tenantId: dto.tenantId,
            externalId: dto.externalId,
          },
        });

        if (existingMessage) {
          this.logger.warn(
            `[Inbound] Duplicate message detected. externalId=${dto.externalId} — skipping.`,
          );
          return {
            customer,
            conversation,
            userMessage: existingMessage,
            aiMessage: null,
            duplicate: true,
          };
        }
      }

      // 3. Store incoming Customer message
      const userMessage = await this.prisma.tenantExt.message.create({
        data: {
          tenantId: dto.tenantId,
          conversationId: conversation.id,
          sender: MessageSender.CUSTOMER,
          content: dto.text,
          externalId: dto.externalId ?? null,
        },
      });

      this.logger.log(`[Inbound] Stored CUSTOMER message id=${userMessage.id}`);

      // 4. Attempt AI auto-reply (non-blocking for the incoming message)
      const aiMessage = await this.autoReplyService.autoReply(
        dto.tenantId,
        conversation.id,
        dto.text,
      );

      return {
        customer,
        conversation,
        userMessage,
        aiMessage,
      };
    });
  }
}
