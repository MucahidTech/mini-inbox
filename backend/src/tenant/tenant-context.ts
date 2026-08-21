import { AsyncLocalStorage } from 'node:async_hooks';

/**
 * TenantContext provides a way to store the current tenant ID
 * in the async execution context so that the Prisma extension
 * can automatically scope queries to the current tenant.
 *
 * This is the foundation of our tenant isolation strategy:
 * every request sets the tenant ID here, and the Prisma
 * extension reads it to scope all database queries.
 */
export class TenantContext {
  private static storage = new AsyncLocalStorage<string>();

  /**
   * Returns the tenant ID from the current async context.
   * Returns null if no tenant is set.
   */
  static getTenantId(): string | null {
    return this.storage.getStore() ?? null;
  }

  /**
   * Runs the given callback with the specified tenant ID in context.
   * Any Prisma queries executed inside the callback will be
   * automatically scoped to this tenant.
   */
  static runWithTenant<T>(
    tenantId: string,
    callback: () => Promise<T>,
  ): Promise<T> {
    return this.storage.run(tenantId, callback);
  }

  /**
   * Runs the given synchronous callback with the specified tenant ID.
   */
  static runWithTenantSync<T>(tenantId: string, callback: () => T): T {
    return this.storage.run(tenantId, callback);
  }
}
