
import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { BookingsService } from './bookings.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { vi } from 'vitest';

describe('BookingsService', () => {
  let service: BookingsService;

  const prismaMock = {
    booking: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
    },
    space: {
      findUnique: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should reject a booking when the end time is before the start time', async () => {
    await expect(
      service.create(1, {
        spaceId: 1,
        startTime: '2026-12-10T12:00:00.000Z',
        endTime: '2026-12-10T10:00:00.000Z',
      }),
    ).rejects.toThrow(BadRequestException);

    expect(prismaMock.space.findUnique).not.toHaveBeenCalled();
  });

  it('should reject a booking when the space does not exist', async () => {
    prismaMock.space.findUnique.mockResolvedValue(null);

    await expect(
      service.create(1, {
        spaceId: 99,
        startTime: '2026-12-10T10:00:00.000Z',
        endTime: '2026-12-10T12:00:00.000Z',
      }),
    ).rejects.toThrow(NotFoundException);

    expect(prismaMock.booking.create).not.toHaveBeenCalled();
  });

  it('should reject overlapping bookings', async () => {
    prismaMock.space.findUnique.mockResolvedValue({ id: 1 });
    prismaMock.booking.findFirst.mockResolvedValue({ id: 5 });

    await expect(
      service.create(1, {
        spaceId: 1,
        startTime: '2026-12-10T10:00:00.000Z',
        endTime: '2026-12-10T12:00:00.000Z',
      }),
    ).rejects.toThrow(ConflictException);

    expect(prismaMock.booking.create).not.toHaveBeenCalled();
  });

  it('should create a booking when no conflict exists', async () => {
    const booking = { id: 10, spaceId: 1, userId: 1 };

    prismaMock.space.findUnique.mockResolvedValue({ id: 1 });
    prismaMock.booking.findFirst.mockResolvedValue(null);
    prismaMock.booking.create.mockResolvedValue(booking);

    const result = await service.create(1, {
      spaceId: 1,
      startTime: '2026-12-10T10:00:00.000Z',
      endTime: '2026-12-10T12:00:00.000Z',
    });

    expect(result).toEqual(booking);
    expect(prismaMock.booking.create).toHaveBeenCalledOnce();
  });
});
