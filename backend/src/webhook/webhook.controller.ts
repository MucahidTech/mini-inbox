import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Logger,
  Param,
  Post,
} from '@nestjs/common';
import { InboundMessageService } from '../message/inbound-message.service';
import { PrismaService } from '../prisma/prisma.service';

/**
 * WebhookController receives incoming messages from external channels.
 *
 * Note: This endpoint does NOT use TenantGuard because the tenant ID
 * comes from the URL parameter (which represents the external channel),
 * not from an authenticated user's header.
 *
 * However, we still verify that the tenant exists before processing.
 */
@Controller('webhook')
export class WebhookController {
  private readonly logger = new Logger(WebhookController.name);

  constructor(
    private readonly inboundMessageService: InboundMessageService,
    private readonly prisma: PrismaService,
  ) {}

  /**
   * POST /webhook/:tenantId/message
   *
   * Body: { externalId?: string, from: string, text: string }
   *
   * This stands in for an incoming WhatsApp message.
   */
  @Post(':tenantId/message')
  @HttpCode(HttpStatus.ACCEPTED) // 202 Accepted
  async receiveMessage(
    @Param('tenantId') tenantId: string,
    @Body() body: { externalId?: string; from?: string; text?: string },
  ) {
    const { externalId, from, text } = body;

    // 1. Validate input
    if (!from || from.trim().length === 0) {
      throw new BadRequestException(
        "Field 'from' is required and cannot be empty.",
      );
    }

    if (!text || text.trim().length === 0) {
      throw new BadRequestException(
        "Field 'text' is required and cannot be empty.",
      );
    }

    this.logger.log(
      `[Webhook] tenant=${tenantId} from=${from} text="${text.slice(0, 100)}..."`,
    );

    // 2. Verify tenant exists before processing
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
    });

    if (!tenant) {
      this.logger.warn(`[Webhook] Tenant not found: ${tenantId}`);
      throw new BadRequestException(`Tenant '${tenantId}' not found`);
    }

    // 3. Process the incoming message
    // This will:
    // - Store the customer message
    // - Trigger auto-reply (unless conversation is taken over)
    try {
      const result = await this.inboundMessageService.processInboundMessage({
        tenantId,
        from: from.trim(),
        text: text.trim(),
        externalId: externalId ?? null,
      });

      this.logger.log(
        `[Webhook] Processed message. conversation=${result.conversation.id} aiReply=${result.aiMessage ? 'yes' : 'no/skipped'}`,
      );

      // Return minimal response — the dashboard will fetch full state via GET endpoints
      if (result.duplicate) {
        return {
          status: 'duplicate',
          conversationId: result.conversation.id,
          messageId: result.userMessage.id,
          aiReplyStored: false,
          message: 'Duplicate message — skipped.',
        };
      }

      return {
        status: 'accepted',
        conversationId: result.conversation.id,
        messageId: result.userMessage.id,
        aiReplyStored: result.aiMessage !== null,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);

      // Log the full error but do NOT expose internals to the caller
      this.logger.error(
        `[Webhook] Failed to process message for tenant=${tenantId} from=${from}: ${errorMessage}`,
      );

      // Return 500 because the message could NOT be stored
      throw error;
    }
  }
}
