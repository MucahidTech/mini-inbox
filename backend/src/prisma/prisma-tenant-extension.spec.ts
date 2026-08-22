import {
  applyTenantToWhere,
  applyTenantToData,
  getTenantIdOrThrow,
  isTenantScopedModel,
} from './prisma-tenant-extension';
import { TenantContext } from '../tenant/tenant-context';

describe('PrismaTenantExtension Helpers', () => {
  const tenantId = 'test-tenant-id';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('isTenantScopedModel', () => {
    it('should return true for Customer', () => {
      expect(isTenantScopedModel('Customer')).toBe(true);
    });

    it('should return true for Conversation', () => {
      expect(isTenantScopedModel('Conversation')).toBe(true);
    });

    it('should return true for Message', () => {
      expect(isTenantScopedModel('Message')).toBe(true);
    });

    it('should return true for KnowledgeBaseEntry', () => {
      expect(isTenantScopedModel('KnowledgeBaseEntry')).toBe(true);
    });

    it('should return false for Tenant', () => {
      expect(isTenantScopedModel('Tenant')).toBe(false);
    });

    it('should return false for unknown model', () => {
      expect(isTenantScopedModel('UnknownModel')).toBe(false);
    });
  });

  describe('getTenantIdOrThrow', () => {
    it('should return tenantId when in context', () => {
      const result = TenantContext.runWithTenantSync(tenantId, () => {
        return getTenantIdOrThrow('Conversation');
      });
      expect(result).toBe(tenantId);
    });

    it('should throw error when no tenantId in context', () => {
      expect(() => getTenantIdOrThrow('Conversation')).toThrow(
        '[TenantIsolation]',
      );
    });
  });

  describe('applyTenantToWhere', () => {
    it('should add tenantId to existing where clause', () => {
      const args = { where: { id: 'conv-1' } };
      const result = applyTenantToWhere(args, tenantId);

      expect(result.where).toEqual({
        id: 'conv-1',
        tenantId,
      });
    });

    it('should create where clause if not provided', () => {
      const args = {};
      const result = applyTenantToWhere(args, tenantId);

      expect(result.where).toEqual({ tenantId });
    });

    it('should not modify non-object where (e.g., unique input)', () => {
      const args = { where: 'simple-string' };
      const result = applyTenantToWhere(args, tenantId);

      // Should return args unchanged
      expect(result).toBe(args);
    });
  });

  describe('applyTenantToData', () => {
    it('should add tenantId to existing data', () => {
      const args = {
        data: {
          conversationId: 'conv-1',
          sender: 'AI',
          content: 'Hello',
        },
      };
      const result = applyTenantToData(args, tenantId);

      expect(result.data).toEqual({
        tenantId,
        conversationId: 'conv-1',
        sender: 'AI',
        content: 'Hello',
      });
    });

    it('should create data object if not provided', () => {
      const args = {};
      const result = applyTenantToData(args, tenantId);

      expect(result.data).toEqual({ tenantId });
    });

    it('should not overwrite existing tenantId if already present', () => {
      const args = {
        data: {
          tenantId: 'different-tenant',
          content: 'Hello',
        },
      };
      const result = applyTenantToData(args, tenantId);

      // Should keep the explicit tenantId (spread order: existing first, then tenantId)
      expect(result.data.tenantId).toBe(tenantId);
    });
  });
});
