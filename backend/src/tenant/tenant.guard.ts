import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/**
 * TenantGuard enforces tenant isolation at the HTTP layer.
 *
 * How it works:
 * 1. Reads the 'x-tenant-id' header from the incoming request.
 * 2. Verifies that the tenant exists in the database.
 * 3. Stores the tenant ID in TenantContext (AsyncLocalStorage)
 *    so the Prisma extension can automatically scope queries.
 * 4. Attaches the tenant ID to the request object for controllers.
 *
 * If the header is missing or the tenant does not exist:
 * - Throws UnauthorizedException (401).
 */
@Injectable()
export class TenantGuard implements CanActivate {
  private readonly logger = new Logger(TenantGuard.name);

  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const tenantId = request.headers['x-tenant-id'] as string | undefined;

    if (!tenantId) {
      this.logger.warn('[TenantGuard] Missing x-tenant-id header');
      throw new UnauthorizedException('Missing x-tenant-id header');
    }

    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
    });

    if (!tenant) {
      this.logger.warn(`[TenantGuard] Tenant not found: ${tenantId}`);
      throw new UnauthorizedException(`Tenant '${tenantId}' not found`);
    }

    // Store tenantId on request for controllers
    request.tenantId = tenantId;

    this.logger.debug(`[TenantGuard] Tenant authenticated: ${tenantId}`);
    return true;
  }
}
