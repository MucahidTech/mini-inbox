import { Module } from '@nestjs/common';
import { TenantGuard } from './tenant.guard';
import { TenantController } from './tenant.controller';

/**
 * TenantModule provides tenant-related infrastructure:
 * - TenantGuard (HTTP guard)
 * - TenantId decorator
 * - TenantContext (already available as static class)
 */
@Module({
  controllers: [TenantController],
  providers: [TenantGuard],
  exports: [TenantGuard],
})
export class TenantModule {}
