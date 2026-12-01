
import { Test, TestingModule } from '@nestjs/testing';
import { BorrowRequestsService } from './borrow-requests.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { vi } from 'vitest';

describe('BorrowRequestsService', () => {
  let service: BorrowRequestsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BorrowRequestsService,
        {
          provide: PrismaService,
          useValue: {
            readingListItem: { findUnique: vi.fn() },
            borrowRequest: {
              findFirst: vi.fn(),
              findUnique: vi.fn(),
              findMany: vi.fn(),
              create: vi.fn(),
              update: vi.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<BorrowRequestsService>(BorrowRequestsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
