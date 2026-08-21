import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Parameter decorator that extracts the tenant ID from the request.
 *
 * Usage in controllers:
 * ```typescript
 * @Get('conversations')
 * async getConversations(@TenantId() tenantId: string) {
 *   // tenantId is available here
 * }
 * ```
 *
 * The tenant ID is set by TenantGuard.
 */
export const TenantId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    return request.tenantId;
  },
);
