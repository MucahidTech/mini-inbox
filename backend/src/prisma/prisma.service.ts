import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { prismaTenantExtension } from './prisma-tenant-extension';

/**
 * PrismaService is the central database access service.
 *
 * It exposes two clients:
 * - `prisma` (inherited from PrismaClient): raw client without tenant isolation.
 *   Use ONLY for queries on Tenant model itself (e.g., fetching tenant list).
 * - `tenantExt`: the extended client with automatic tenant isolation.
 *   Use for ALL queries on Customer, Conversation, Message, KnowledgeBaseEntry.
 *
 * If a query is attempted on tenant-scoped models without a tenant context,
 * the extension will throw an error to prevent accidental cross-tenant access.
 */
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  /**
   * Extended Prisma client with tenant isolation.
   * Use this for all queries on tenant-scoped models.
   */
  public readonly tenantExt = this.$extends(prismaTenantExtension);

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
