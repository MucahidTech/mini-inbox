import {
  Body,
  Controller,
  Get,
  Logger,
  Param,
  Post,
  UseGuards,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { ConversationService } from './conversation.service';
import { TenantGuard } from '../tenant/tenant.guard';
import { TenantInterceptor } from '../tenant/tenant.interceptor';
import { TenantId } from '../tenant/tenant-id.decorator';

/**
 * ConversationController exposes the dashboard API for conversations.
 *
 * All endpoints are protected by TenantGuard, which:
 * - Reads x-tenant-id header.
 * - Verifies the tenant exists.
 * - Sets the tenant context for automatic query scoping.
 */
@Controller('conversations')
@UseGuards(TenantGuard)
@UseInterceptors(TenantInterceptor)
export class ConversationController {
  private readonly logger = new Logger(ConversationController.name);

  constructor(private readonly conversationService: ConversationService) {}

  /**
   * GET /conversations
   * Returns all conversations for the current tenant.
   */
  @Get()
  async getConversations(@TenantId() tenantId: string) {
    this.logger.log(`[GET /conversations] tenant=${tenantId}`);
    return this.conversationService.getConversations(tenantId);
  }

  /**
   * GET /conversations/:id
   * Returns a single conversation with all messages.
   */
  @Get(':id')
  async getConversationById(
    @TenantId() tenantId: string,
    @Param('id') conversationId: string,
  ) {
    this.logger.log(
      `[GET /conversations/${conversationId}] tenant=${tenantId}`,
    );
    return this.conversationService.getConversationById(
      tenantId,
      conversationId,
    );
  }

  /**
   * POST /conversations/:id/takeover
   * Disables AI auto-reply for this conversation.
   */
  @Post(':id/takeover')
  async takeoverConversation(
    @TenantId() tenantId: string,
    @Param('id') conversationId: string,
  ) {
    this.logger.log(
      `[POST /conversations/${conversationId}/takeover] tenant=${tenantId}`,
    );
    return this.conversationService.takeoverConversation(
      tenantId,
      conversationId,
    );
  }

  /**
   * POST /conversations/:id/release
   * Re-enables AI auto-reply for this conversation.
   */
  @Post(':id/release')
  async releaseConversation(
    @TenantId() tenantId: string,
    @Param('id') conversationId: string,
  ) {
    this.logger.log(
      `[POST /conversations/${conversationId}/release] tenant=${tenantId}`,
    );
    return this.conversationService.releaseConversation(
      tenantId,
      conversationId,
    );
  }

  /**
   * POST /conversations/:id/reply
   * Sends a manual operator reply.
   */
  @Post(':id/reply')
  async operatorReply(
    @TenantId() tenantId: string,
    @Param('id') conversationId: string,
    @Body('text') text: string,
  ) {
    if (!text || text.trim().length === 0) {
      throw new BadRequestException('Reply text is required.');
    }

    this.logger.log(
      `[POST /conversations/${conversationId}/reply] tenant=${tenantId} text="${text.slice(0, 50)}..."`,
    );
    return this.conversationService.operatorReply(
      tenantId,
      conversationId,
      text.trim(),
    );
  }
}
