import { Controller, Get, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/**
 * TenantController exposes public tenant information.
 *
 * This endpoint is intentionally public (no TenantGuard)
 * because the frontend needs to display a tenant switcher
 * BEFORE the user selects which tenant to operate as.
 *
 * In production, this would be behind authentication and
 * would only return tenants the user has access to.
 */
@Controller('tenants')
export class TenantController {
  private readonly logger = new Logger(TenantController.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * GET /tenants
   *
   * Returns a minimal list of tenants (id + name only).
   * No system prompts or knowledge base — just what the
   * frontend needs for the dropdown switcher.
   */
  @Get()
  async getTenants() {
    this.logger.log('[GET /tenants] Fetching tenant list for switcher');

    const tenants = await this.prisma.tenant.findMany({
      select: {
        id: true,
        name: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    return tenants;
  }
}
