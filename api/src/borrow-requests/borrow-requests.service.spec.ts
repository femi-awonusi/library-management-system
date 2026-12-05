
import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { BorrowRequestsService } from './borrow-requests.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { BorrowStatus } from '../generated/prisma/enums.js';
import { vi } from 'vitest';

describe('BorrowRequestsService', () => {
  let service: BorrowRequestsService;

  const prismaMock = {
    readingListItem: {
      findUnique: vi.fn(),
    },
    borrowRequest: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BorrowRequestsService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<BorrowRequestsService>(BorrowRequestsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should reject a request when the book is not in the reading list', async () => {
    prismaMock.readingListItem.findUnique.mockResolvedValue(null);

    await expect(
      service.create(1, { bookId: 2 }),
    ).rejects.toThrow(BadRequestException);

    expect(prismaMock.borrowRequest.create).not.toHaveBeenCalled();
  });

  it('should reject a duplicate active borrow request', async () => {
    prismaMock.readingListItem.findUnique.mockResolvedValue({ id: 1 });
    prismaMock.borrowRequest.findFirst.mockResolvedValue({ id: 5 });

    await expect(
      service.create(1, { bookId: 2 }),
    ).rejects.toThrow('You already have an active request for this book');

    expect(prismaMock.borrowRequest.create).not.toHaveBeenCalled();
  });

  it('should create a borrow request when the book is in the reading list and no active request exists', async () => {
    const borrowRequest = { id: 10, userId: 1, bookId: 2 };

    prismaMock.readingListItem.findUnique.mockResolvedValue({ id: 1 });
    prismaMock.borrowRequest.findFirst.mockResolvedValue(null);
    prismaMock.borrowRequest.create.mockResolvedValue(borrowRequest);

    const result = await service.create(1, { bookId: 2 });

    expect(result).toEqual(borrowRequest);
    expect(prismaMock.borrowRequest.create).toHaveBeenCalledOnce();

    const createCall = prismaMock.borrowRequest.create.mock.calls[0][0];
    const requestDate = createCall.data.requestDate as Date;
    const dueDate = createCall.data.dueDate as Date;

    expect(dueDate.getTime() - requestDate.getTime()).toBe(
      14 * 24 * 60 * 60 * 1000,
    );
  });

  it('should reject returning a borrow request that is not approved', async () => {
    prismaMock.borrowRequest.findUnique.mockResolvedValue({
      id: 5,
      status: BorrowStatus.PENDING,
      dueDate: new Date('2026-12-20T00:00:00.000Z'),
    });

    await expect(
      service.updateStatus(5, { status: BorrowStatus.RETURNED }),
    ).rejects.toThrow(BadRequestException);

    expect(prismaMock.borrowRequest.update).not.toHaveBeenCalled();
  });

  it('should reject updating a borrow request that does not exist', async () => {
    prismaMock.borrowRequest.findUnique.mockResolvedValue(null);

    await expect(
      service.updateStatus(99, { status: BorrowStatus.RETURNED }),
    ).rejects.toThrow(NotFoundException);
  });
});
