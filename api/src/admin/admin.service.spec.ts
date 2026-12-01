
import { Test, TestingModule } from '@nestjs/testing';
import { AdminService } from './admin.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { BorrowRequestsService } from '../borrow-requests/borrow-requests.service.js';
import { vi } from 'vitest';

describe('AdminService', () => {
  let service: AdminService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminService,
        {
          provide: PrismaService,
          useValue: {
            borrowRequest: { findMany: vi.fn() },
            booking: { findMany: vi.fn() },
          },
        },
        {
          provide: BorrowRequestsService,
          useValue: {
            updateStatus: vi.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AdminService>(AdminService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
