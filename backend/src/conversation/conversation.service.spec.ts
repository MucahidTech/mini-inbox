import { Test, TestingModule } from '@nestjs/testing';
import { ConversationService } from './conversation.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';
import { MessageSender } from '@prisma/client';

describe('ConversationService', () => {
  let service: ConversationService;
  let prismaMock: {
    tenantExt: {
      conversation: {
        findMany: jest.Mock;
        findFirst: jest.Mock;
        create: jest.Mock;
        update: jest.Mock;
      };
      message: {
        create: jest.Mock;
      };
    };
    tenant: {
      findUnique: jest.Mock;
    };
  };

  const tenantA = 'tenant-a-id';
  const tenantB = 'tenant-b-id';

  const mockConversationA = {
    id: 'conv-a-1',
    tenantId: tenantA,
    customerId: 'customer-a-1',
    from: '+966500000001',
    isTakenOver: false,
    createdAt: new Date('2026-08-01T10:00:00Z'),
    updatedAt: new Date('2026-08-01T10:00:00Z'),
    customer: {
      id: 'customer-a-1',
      tenantId: tenantA,
      from: '+966500000001',
      externalId: null,
      name: 'Customer A',
      createdAt: new Date('2026-08-01T10:00:00Z'),
      updatedAt: new Date('2026-08-01T10:00:00Z'),
    },
    messages: [
      {
        id: 'msg-a-1',
        conversationId: 'conv-a-1',
        tenantId: tenantA,
        sender: MessageSender.CUSTOMER,
        content: 'Hello from Customer A',
        createdAt: new Date('2026-08-01T10:01:00Z'),
      },
    ],
  };

  const mockConversationB = {
    id: 'conv-b-1',
    tenantId: tenantB,
    customerId: 'customer-b-1',
    from: '+966500000002',
    isTakenOver: false,
    createdAt: new Date('2026-08-01T11:00:00Z'),
    updatedAt: new Date('2026-08-01T11:00:00Z'),
    customer: {
      id: 'customer-b-1',
      tenantId: tenantB,
      from: '+966500000002',
      externalId: null,
      name: 'Customer B',
      createdAt: new Date('2026-08-01T11:00:00Z'),
      updatedAt: new Date('2026-08-01T11:00:00Z'),
    },
    messages: [],
  };

  beforeEach(async () => {
    // Create mock PrismaService
    prismaMock = {
      tenantExt: {
        conversation: {
          findMany: jest.fn(),
          findFirst: jest.fn(),
          create: jest.fn(),
          update: jest.fn(),
        },
        message: {
          create: jest.fn(),
        },
      },
      tenant: {
        findUnique: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConversationService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<ConversationService>(ConversationService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ============================================
  // Tests
  // ============================================

  describe('getConversations', () => {
    it('should return only conversations for the specified tenant', async () => {
      prismaMock.tenantExt.conversation.findMany.mockResolvedValue([
        mockConversationA,
      ]);

      const result = await service.getConversations(tenantA);

      expect(result).toEqual([mockConversationA]);
      expect(prismaMock.tenantExt.conversation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { tenantId: tenantA },
        }),
      );
    });

    it('should return empty array when no conversations exist', async () => {
      prismaMock.tenantExt.conversation.findMany.mockResolvedValue([]);

      const result = await service.getConversations(tenantA);

      expect(result).toEqual([]);
    });
  });

  describe('getConversationById', () => {
    it('should return the conversation when tenant matches', async () => {
      prismaMock.tenantExt.conversation.findFirst.mockResolvedValue(
        mockConversationA,
      );

      const result = await service.getConversationById(tenantA, 'conv-a-1');

      expect(result).toEqual(mockConversationA);
      expect(prismaMock.tenantExt.conversation.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            id: 'conv-a-1',
            tenantId: tenantA,
          },
        }),
      );
    });

    it('should throw NotFoundException when conversation belongs to another tenant', async () => {
      // Simulate Prisma returning null because where clause didn't match
      prismaMock.tenantExt.conversation.findFirst.mockResolvedValue(null);

      await expect(
        service.getConversationById(tenantA, 'conv-b-1'),
      ).rejects.toThrow(NotFoundException);

      // Verify the query included both id AND tenantId
      expect(prismaMock.tenantExt.conversation.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            id: 'conv-b-1',
            tenantId: tenantA,
          },
        }),
      );
    });

    it('should throw NotFoundException when conversation does not exist', async () => {
      prismaMock.tenantExt.conversation.findFirst.mockResolvedValue(null);

      await expect(
        service.getConversationById(tenantA, 'nonexistent-id'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('takeoverConversation', () => {
    it('should update isTakenOver to true and return full conversation', async () => {
      const updatedConversation = {
        ...mockConversationA,
        isTakenOver: true,
      };

      prismaMock.tenantExt.conversation.findFirst
        .mockResolvedValueOnce(mockConversationA) // First call: check existence
        .mockResolvedValueOnce(updatedConversation); // Second call: return updated

      prismaMock.tenantExt.conversation.update.mockResolvedValue(
        updatedConversation,
      );

      const result = await service.takeoverConversation(tenantA, 'conv-a-1');

      expect(result.isTakenOver).toBe(true);
      expect(prismaMock.tenantExt.conversation.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'conv-a-1' },
          data: { isTakenOver: true },
        }),
      );
    });

    it('should throw NotFoundException when trying to take over another tenant conversation', async () => {
      prismaMock.tenantExt.conversation.findFirst.mockResolvedValue(null);

      await expect(
        service.takeoverConversation(tenantA, 'conv-b-1'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('releaseConversation', () => {
    it('should update isTakenOver to false and return full conversation', async () => {
      const takenOverConversation = {
        ...mockConversationA,
        isTakenOver: true,
      };
      const releasedConversation = {
        ...mockConversationA,
        isTakenOver: false,
      };

      prismaMock.tenantExt.conversation.findFirst
        .mockResolvedValueOnce(takenOverConversation)
        .mockResolvedValueOnce(releasedConversation);

      prismaMock.tenantExt.conversation.update.mockResolvedValue(
        releasedConversation,
      );

      const result = await service.releaseConversation(tenantA, 'conv-a-1');

      expect(result.isTakenOver).toBe(false);
      expect(prismaMock.tenantExt.conversation.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'conv-a-1' },
          data: { isTakenOver: false },
        }),
      );
    });

    it('should throw NotFoundException when trying to release another tenant conversation', async () => {
      prismaMock.tenantExt.conversation.findFirst.mockResolvedValue(null);

      await expect(
        service.releaseConversation(tenantA, 'conv-b-1'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
