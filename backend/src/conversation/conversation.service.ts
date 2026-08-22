import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Conversation, MessageSender } from '@prisma/client';

/**
 * ConversationService manages conversation queries for the dashboard.
 *
 * Every query is scoped by tenantId — both explicitly in the where
 * clause AND automatically via the Prisma extension (tenantExt).
 */
@Injectable()
export class ConversationService {
  private readonly logger = new Logger(ConversationService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Finds or creates a conversation for an incoming message.
   * This is used by InboundMessageService.
   */
  async findOrCreateConversation(
    tenantId: string,
    customerId: string,
    from: string,
  ): Promise<Conversation> {
    let conversation = await this.prisma.tenantExt.conversation.findFirst({
      where: {
        tenantId,
        from,
      },
    });

    if (conversation) {
      return conversation;
    }

    return this.prisma.tenantExt.conversation.create({
      data: {
        tenantId,
        customerId,
        from,
      },
    });
  }

  /**
   * Returns all conversations for the given tenant, ordered by most recent activity.
   */
  async getConversations(tenantId: string) {
    return this.prisma.tenantExt.conversation.findMany({
      where: { tenantId },
      include: {
        customer: true,
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  /**
   * Returns a single conversation with all messages, scoped by tenant.
   * Throws 404 if not found (to avoid leaking other tenants' data).
   */
  async getConversationById(tenantId: string, conversationId: string) {
    const conversation = await this.prisma.tenantExt.conversation.findFirst({
      where: {
        id: conversationId,
        tenantId,
      },
      include: {
        customer: true,
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!conversation) {
      throw new NotFoundException(`Conversation '${conversationId}' not found`);
    }

    return conversation;
  }

  /**
   * Marks a conversation as taken over by an operator.
   * Returns the full conversation with customer and messages.
   */
  async takeoverConversation(tenantId: string, conversationId: string) {
    const conversation = await this.prisma.tenantExt.conversation.findFirst({
      where: {
        id: conversationId,
        tenantId,
      },
    });

    if (!conversation) {
      throw new NotFoundException(`Conversation '${conversationId}' not found`);
    }

    await this.prisma.tenantExt.conversation.update({
      where: { id: conversationId },
      data: { isTakenOver: true },
    });

    // Return full conversation detail
    const updatedConversation =
      await this.prisma.tenantExt.conversation.findFirst({
        where: {
          id: conversationId,
          tenantId,
        },
        include: {
          customer: true,
          messages: {
            orderBy: { createdAt: 'asc' },
          },
        },
      });

    return updatedConversation;
  }

  /**
   * Re-enables AI auto-reply for a conversation.
   * This undoes the takeover action.
   */
  async releaseConversation(tenantId: string, conversationId: string) {
    const conversation = await this.prisma.tenantExt.conversation.findFirst({
      where: {
        id: conversationId,
        tenantId,
      },
    });

    if (!conversation) {
      throw new NotFoundException(`Conversation '${conversationId}' not found`);
    }

    await this.prisma.tenantExt.conversation.update({
      where: { id: conversationId },
      data: { isTakenOver: false },
    });

    const updatedConversation =
      await this.prisma.tenantExt.conversation.findFirst({
        where: {
          id: conversationId,
          tenantId,
        },
        include: {
          customer: true,
          messages: {
            orderBy: { createdAt: 'asc' },
          },
        },
      });

    return updatedConversation;
  }

  /**
   * Creates an operator reply message in a conversation.
   * Throws 404 if conversation not found (tenant-scoped).
   */
  async operatorReply(tenantId: string, conversationId: string, text: string) {
    const conversation = await this.prisma.tenantExt.conversation.findFirst({
      where: {
        id: conversationId,
        tenantId,
      },
    });

    if (!conversation) {
      throw new NotFoundException(`Conversation '${conversationId}' not found`);
    }

    return this.prisma.tenantExt.message.create({
      data: {
        tenantId,
        conversationId,
        sender: MessageSender.OPERATOR,
        content: text,
      },
    });
  }
}
