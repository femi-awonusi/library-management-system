
import { Test, TestingModule } from '@nestjs/testing';
import { ReviewsService } from './reviews.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { vi } from 'vitest';

describe('ReviewsService', () => {
  let service: ReviewsService;

  const prismaMock = {
    book: {
      findUnique: vi.fn(),
    },
    review: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReviewsService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<ReviewsService>(ReviewsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should calculate the average rating for a book', async () => {
    prismaMock.book.findUnique.mockResolvedValue({ id: 1 });
    prismaMock.review.findMany.mockResolvedValue([
      { rating: 5 },
      { rating: 4 },
      { rating: 3 },
    ]);

    const result = await service.findByBook(1);

    expect(result.averageRating).toBe(4);
    expect(result.totalReviews).toBe(3);
  });

  it('should return zero when a book has no reviews', async () => {
    prismaMock.book.findUnique.mockResolvedValue({ id: 1 });
    prismaMock.review.findMany.mockResolvedValue([]);

    const result = await service.findByBook(1);

    expect(result.averageRating).toBe(0);
    expect(result.totalReviews).toBe(0);
  });

  it('should reject a review for a book that does not exist', async () => {
    prismaMock.book.findUnique.mockResolvedValue(null);

    await expect(service.findByBook(99)).rejects.toThrow(
      'Book not found',
    );
  });
});
