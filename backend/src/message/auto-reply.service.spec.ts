import { Test, TestingModule } from '@nestjs/testing';
import { AutoReplyService } from './auto-reply.service';
import { PrismaService } from '../prisma/prisma.service';
import { LLMProviderFactory } from '../llm/llm-provider.factory';
import { MessageSender } from '@prisma/client';

describe('AutoReplyService', () => {
  let service: AutoReplyService;

  // Mock PrismaService
  const prismaMock = {
    tenantExt: {
      conversation: {
        findFirst: jest.fn(),
      },
      message: {
        create: jest.fn(),
      },
      knowledgeBaseEntry: {
        findMany: jest.fn(),
      },
    },
    tenant: {
      findUnique: jest.fn(),
    },
  };

  // Mock LLMProviderFactory
  const llmFactoryMock = {
    getProvider: jest.fn(),
  };

  // Mock LLM Provider
  const llmProviderMock = {
    generateReply: jest.fn(),
  };

  const tenantId = 'tenant-a-id';
  const conversationId = 'conv-a-1';

  const baseConversation = {
    id: conversationId,
    tenantId,
    customerId: 'customer-a-1',
    from: '+966500000001',
    isTakenOver: false,
    createdAt: new Date('2026-08-01T10:00:00Z'),
    updatedAt: new Date('2026-08-01T10:00:00Z'),
    tenant: {
      id: tenantId,
      name: 'Test Tenant',
      systemPrompt: 'You are a helpful assistant.',
      createdAt: new Date('2026-08-01T09:00:00Z'),
      updatedAt: new Date('2026-08-01T09:00:00Z'),
    },
    messages: [
      {
        id: 'msg-1',
        conversationId,
        tenantId,
        sender: MessageSender.CUSTOMER,
        content: 'Hello!',
        createdAt: new Date('2026-08-01T10:01:00Z'),
      },
    ],
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    // Reset mock implementations
    llmFactoryMock.getProvider.mockReturnValue(llmProviderMock);
    prismaMock.tenantExt.knowledgeBaseEntry.findMany.mockResolvedValue([]);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AutoReplyService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
        {
          provide: LLMProviderFactory,
          useValue: llmFactoryMock,
        },
      ],
    }).compile();

    service = module.get<AutoReplyService>(AutoReplyService);
  });

  // ============================================
  // Tests
  // ============================================

  describe('autoReply', () => {
    it('should generate and store AI reply when conversation is NOT taken over', async () => {
      const conversationNotTakenOver = {
        ...baseConversation,
        isTakenOver: false,
      };

      const aiReply = 'This is an automated AI reply.';
      const storedMessage = {
        id: 'ai-msg-1',
        conversationId,
        tenantId,
        sender: MessageSender.AI,
        content: aiReply,
        createdAt: new Date('2026-08-01T10:02:00Z'),
      };

      prismaMock.tenantExt.conversation.findFirst.mockResolvedValue(
        conversationNotTakenOver,
      );
      llmProviderMock.generateReply.mockResolvedValue(aiReply);
      prismaMock.tenantExt.message.create.mockResolvedValue(storedMessage);

      const result = await service.autoReply(
        tenantId,
        conversationId,
        'Hello!',
      );

      expect(result).not.toBeNull();
      expect(result!.id).toBe('ai-msg-1');
      expect(result!.content).toBe(aiReply);

      // Verify message was created with sender: AI
      expect(prismaMock.tenantExt.message.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            sender: MessageSender.AI,
            content: aiReply,
          }),
        }),
      );
    });

    it('should SKIP auto-reply when conversation IS taken over', async () => {
      const takenOverConversation = {
        ...baseConversation,
        isTakenOver: true,
      };

      prismaMock.tenantExt.conversation.findFirst.mockResolvedValue(
        takenOverConversation,
      );

      const result = await service.autoReply(
        tenantId,
        conversationId,
        'Hello!',
      );

      expect(result).toBeNull();

      // Verify LLM was NOT called
      expect(llmProviderMock.generateReply).not.toHaveBeenCalled();

      // Verify message was NOT created
      expect(prismaMock.tenantExt.message.create).not.toHaveBeenCalled();
    });

    it('should return null when conversation is not found', async () => {
      prismaMock.tenantExt.conversation.findFirst.mockResolvedValue(null);

      const result = await service.autoReply(
        tenantId,
        'nonexistent-id',
        'Hello!',
      );

      expect(result).toBeNull();
      expect(llmProviderMock.generateReply).not.toHaveBeenCalled();
    });

    it('should handle LLM failure gracefully and return null', async () => {
      const conversationNotTakenOver = {
        ...baseConversation,
        isTakenOver: false,
      };

      prismaMock.tenantExt.conversation.findFirst.mockResolvedValue(
        conversationNotTakenOver,
      );
      llmProviderMock.generateReply.mockRejectedValue(
        new Error('LLM API Error'),
      );

      const result = await service.autoReply(
        tenantId,
        conversationId,
        'Hello!',
      );

      expect(result).toBeNull();
      // Message should NOT be created
      expect(prismaMock.tenantExt.message.create).not.toHaveBeenCalled();
    });

    it('should include knowledge base entries in context', async () => {
      const conversationNotTakenOver = {
        ...baseConversation,
        isTakenOver: false,
      };

      const kbEntries = [
        {
          id: 'kb-1',
          tenantId,
          title: 'Return Policy',
          content: 'Returns allowed within 14 days.',
          createdAt: new Date('2026-08-01T09:00:00Z'),
          updatedAt: new Date('2026-08-01T09:00:00Z'),
        },
      ];

      const aiReply = 'You can return within 14 days.';
      const storedMessage = {
        id: 'ai-msg-2',
        conversationId,
        tenantId,
        sender: MessageSender.AI,
        content: aiReply,
        createdAt: new Date('2026-08-01T10:03:00Z'),
      };

      prismaMock.tenantExt.conversation.findFirst.mockResolvedValue(
        conversationNotTakenOver,
      );
      prismaMock.tenantExt.knowledgeBaseEntry.findMany.mockResolvedValue(
        kbEntries,
      );
      llmProviderMock.generateReply.mockResolvedValue(aiReply);
      prismaMock.tenantExt.message.create.mockResolvedValue(storedMessage);

      await service.autoReply(
        tenantId,
        conversationId,
        'What is the return policy?',
      );

      // Verify knowledge base was fetched
      expect(
        prismaMock.tenantExt.knowledgeBaseEntry.findMany,
      ).toHaveBeenCalled();

      // Verify LLM was called with knowledge context
      expect(llmProviderMock.generateReply).toHaveBeenCalledWith(
        expect.any(String),
        expect.stringContaining('Return Policy'),
        expect.any(String),
      );
    });
  });
});
