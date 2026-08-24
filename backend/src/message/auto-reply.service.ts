import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LLMProviderFactory } from '../llm/llm-provider.factory';
import { TenantContext } from '../tenant/tenant-context';
import { MessageSender } from '@prisma/client';

/**
 * AutoReplyService handles the automatic AI response to incoming messages.
 *
 * Flow:
 * 1. Fetches the conversation with tenant and customer info.
 * 2. Checks if the conversation has been taken over by an operator.
 *    If so, skips the auto-reply entirely.
 * 3. Fetches the tenant's system prompt and knowledge base.
 * 4. Calls the LLM provider to generate a reply.
 * 5. Stores the reply as an AI message.
 *
 * Error handling:
 * - If the LLM call fails, we log the error and return null.
 *   The incoming message is NEVER lost — it was already stored
 *   by InboundMessageService before this is called.
 */
@Injectable()
export class AutoReplyService {
  private readonly logger = new Logger(AutoReplyService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly llmFactory: LLMProviderFactory,
  ) {}

  /**
   * Attempts to generate and store an AI reply for the given conversation.
   *
   * @param tenantId - The tenant ID (for context wrapping).
   * @param conversationId - The conversation ID.
   * @param incomingMessageText - The customer's message text (for context).
   * @returns The stored AI message, or null if skipped or failed.
   */
  async autoReply(
    tenantId: string,
    conversationId: string,
    incomingMessageText: string,
  ): Promise<{ id: string; content: string } | null> {
    return TenantContext.runWithTenant(tenantId, async () => {
      // 1. Fetch the conversation with tenant info
      const conversation = await this.prisma.tenantExt.conversation.findFirst({
        where: { id: conversationId },
        include: {
          tenant: true,
          messages: {
            orderBy: { createdAt: 'desc' },
            take: 5,
          },
        },
      });

      if (!conversation) {
        this.logger.warn(
          `[AutoReply] Conversation ${conversationId} not found.`,
        );
        return null;
      }

      // 2. Check if taken over by operator
      if (conversation.isTakenOver) {
        this.logger.log(
          `[AutoReply] Conversation ${conversationId} is taken over. Skipping.`,
        );
        return null;
      }

      // 3. Build knowledge base context
      const knowledgeEntries =
        await this.prisma.tenantExt.knowledgeBaseEntry.findMany({
          where: { tenantId },
        });

      const kbContext = knowledgeEntries
        .map((entry) => `[${entry.title}]: ${entry.content}`)
        .join('\n');

      // 4. Build recent messages context (for better replies)
      // const recentMessages = conversation.messages
      //   .slice()
      //   .reverse()
      //   .map((msg) => `${msg.sender}: ${msg.content}`)
      //   .join('\n');

      // 5. Call LLM provider
      try {
        const llmProvider = this.llmFactory.getProvider();
        const systemPrompt = conversation.tenant.systemPrompt;

        const aiReplyText = await llmProvider.generateReply(
          systemPrompt,
          kbContext,
          incomingMessageText,
        );

        // 6. Store the AI reply
        const aiMessage = await this.prisma.tenantExt.message.create({
          data: {
            tenantId,
            conversationId: conversation.id,
            sender: MessageSender.AI,
            content: aiReplyText,
          },
        });

        this.logger.log(
          `[AutoReply] Stored AI reply id=${aiMessage.id} for conversation=${conversation.id}`,
        );
        return {
          id: aiMessage.id,
          content: aiMessage.content,
        };
      } catch (error) {
        // Log the error but do NOT throw — the incoming message is already stored.
        const errorMessage =
          error instanceof Error ? error.message : String(error);
        this.logger.error(
          `[AutoReply] Failed to generate AI reply for conversation=${conversationId}. Error: ${errorMessage}`,
        );
        return null;
      }
    });
  }
}
