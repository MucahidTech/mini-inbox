import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TenantContext } from '../tenant/tenant-context';
import { Conversation } from '@prisma/client';

@Injectable()
export class ConversationService {
  private readonly logger = new Logger(ConversationService.name);

  constructor(private readonly prisma: PrismaService) {}

  async findOrCreateConversation(
    customerId: string,
    from: string,
  ): Promise<Conversation> {
    // Find by 'from' — tenantId is added automatically by the extension
    let conversation = await this.prisma.tenantExt.conversation.findFirst({
      where: { from },
    });

    if (conversation) {
      this.logger.debug(
        `Found existing conversation by from: ${conversation.id}`,
      );
      return conversation;
    }

    // Create new conversation
    const tenantId = TenantContext.getTenantId();
    if (!tenantId) {
      throw new Error(
        '[ConversationService] No tenantId in context while creating conversation.',
      );
    }

    this.logger.debug(`Creating new conversation for from: ${from}`);
    return this.prisma.tenantExt.conversation.create({
      data: {
        tenantId,
        customerId,
        from,
      },
    });
  }
}
