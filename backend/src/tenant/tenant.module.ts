import { Module } from '@nestjs/common';
import { TenantGuard } from './tenant.guard';
import { TenantId } from './tenant-id.decorator';

/**
 * TenantModule provides tenant-related infrastructure:
 * - TenantGuard (HTTP guard)
 * - TenantId decorator
 * - TenantContext (already available as static class)
 */
@Module({
  providers: [TenantGuard],
  exports: [TenantGuard],
})
export class TenantModule {}
