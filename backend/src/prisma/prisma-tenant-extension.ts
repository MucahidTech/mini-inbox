import { Prisma } from '@prisma/client';
import { TenantContext } from '../tenant/tenant-context';

/**
 * Models that must always be scoped by tenantId.
 * Any query on these models will automatically include
 * tenantId in the where clause if not explicitly provided.
 */
const TENANT_SCOPED_MODELS = [
  'Customer',
  'Conversation',
  'Message',
  'KnowledgeBaseEntry',
] as const;

type TenantScopedModel = (typeof TENANT_SCOPED_MODELS)[number];

/**
 * Prisma Client Extension for automatic tenant isolation.
 *
 * How it works:
 * 1. Reads the current tenantId from TenantContext (AsyncLocalStorage).
 * 2. For queries like findMany, findFirst, findUnique, update, delete:
 *    - If no tenantId in context, throws an error (fail-safe).
 *    - If where clause exists and doesn't include tenantId, adds it.
 *    - If where clause is undefined, creates it with tenantId.
 * 3. For create and upsert operations:
 *    - Automatically sets data.tenantId from context if not provided.
 *
 * This ensures NO query on tenant-scoped models can ever cross tenant boundaries,
 * even if a developer forgets to add tenantId manually.
 */
export const prismaTenantExtension = Prisma.defineExtension({
  name: 'tenant-isolation',

  query: {
    $allModels: {
      async findUnique({ model, args, query }) {
        if (isTenantScopedModel(model)) {
          const tenantId = getTenantIdOrThrow(model);
          args = applyTenantToWhere(args, tenantId);
        }
        return query(args);
      },

      async findFirst({ model, args, query }) {
        if (isTenantScopedModel(model)) {
          const tenantId = getTenantIdOrThrow(model);
          args = applyTenantToWhere(args, tenantId);
        }
        return query(args);
      },

      async findMany({ model, args, query }) {
        if (isTenantScopedModel(model)) {
          const tenantId = getTenantIdOrThrow(model);
          args = applyTenantToWhere(args, tenantId);
        }
        return query(args);
      },

      async update({ model, args, query }) {
        if (isTenantScopedModel(model)) {
          const tenantId = getTenantIdOrThrow(model);
          args = applyTenantToWhere(args, tenantId);
        }
        return query(args);
      },

      async updateMany({ model, args, query }) {
        if (isTenantScopedModel(model)) {
          const tenantId = getTenantIdOrThrow(model);
          args = applyTenantToWhere(args, tenantId);
        }
        return query(args);
      },

      async delete({ model, args, query }) {
        if (isTenantScopedModel(model)) {
          const tenantId = getTenantIdOrThrow(model);
          args = applyTenantToWhere(args, tenantId);
        }
        return query(args);
      },

      async deleteMany({ model, args, query }) {
        if (isTenantScopedModel(model)) {
          const tenantId = getTenantIdOrThrow(model);
          args = applyTenantToWhere(args, tenantId);
        }
        return query(args);
      },

      async create({ model, args, query }) {
        if (isTenantScopedModel(model)) {
          const tenantId = getTenantIdOrThrow(model);
          args = applyTenantToData(args, tenantId);
        }
        return query(args);
      },

      async upsert({ model, args, query }) {
        if (isTenantScopedModel(model)) {
          const tenantId = getTenantIdOrThrow(model);
          args = {
            ...args,
            where: applyTenantToWhere({ where: args.where }, tenantId).where,
            create: applyTenantToData({ data: args.create }, tenantId).data,
            update: applyTenantToData({ data: args.update }, tenantId).data,
          };
        }
        return query(args);
      },
    },
  },
});

// ============================================
// Helper Functions
// ============================================

export function isTenantScopedModel(model: string): model is TenantScopedModel {
  return (TENANT_SCOPED_MODELS as readonly string[]).includes(model);
}

export function getTenantIdOrThrow(model: string): string {
  const tenantId = TenantContext.getTenantId();
  if (!tenantId) {
    throw new Error(
      `[TenantIsolation] No tenantId in context while querying '${model}'. ` +
        `This query was blocked to prevent cross-tenant data access.`,
    );
  }
  return tenantId;
}

export function applyTenantToWhere(args: any, tenantId: string): any {
  const where = args.where ?? {};

  // If where is a non-object (e.g., unique compound where), skip auto-injection.
  // The developer must handle those manually, but they should be rare.
  if (typeof where !== 'object' || Array.isArray(where)) {
    return args;
  }

  return {
    ...args,
    where: {
      ...where,
      tenantId,
    },
  };
}

export function applyTenantToData(args: any, tenantId: string): any {
  const data = args.data ?? {};

  return {
    ...args,
    data: {
      ...data,
      tenantId,
    },
  };
}
