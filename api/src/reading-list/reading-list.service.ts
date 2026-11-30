
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ReadingListService {
  constructor(private readonly prisma: PrismaService) {}

  // Retrieve the authenticated user's reading list.
  async findAll(userId: number) {
    return this.prisma.readingListItem.findMany({
      where: { userId },
      include: {
        book: {
          include: {
            genre: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // Add a book to the user's reading list.
  async add(userId: number, bookId: number) {
    const book = await this.prisma.book.findUnique({
      where: { id: bookId },
    });

    if (!book) {
      throw new NotFoundException('Book not found');
    }

    return this.prisma.readingListItem.upsert({
      where: {
        userId_bookId: {
          userId,
          bookId,
        },
      },
      update: {},
      create: {
        userId,
        bookId,
      },
      include: {
        book: {
          include: {
            genre: true,
          },
        },
      },
    });
  }

  // Remove a specific book from the user's reading list.
  async remove(userId: number, bookId: number) {
    const result = await this.prisma.readingListItem.deleteMany({
      where: {
        userId,
        bookId,
      },
    });

    if (result.count === 0) {
      throw new NotFoundException(
        'Book not found in your reading list',
      );
    }

    return {
      message: 'Book removed from reading list',
    };
  }

  // Clear the user's entire reading list.
  async clear(userId: number) {
    const result = await this.prisma.readingListItem.deleteMany({
      where: { userId },
    });

    return {
      message: 'Reading list cleared successfully',
      deletedCount: result.count,
    };
  }

  // Merge guest reading-list books into the user's account.
  async merge(userId: number, bookIds: number[]) {
    const uniqueBookIds = [...new Set(bookIds)];

    const existingBooks = await this.prisma.book.findMany({
      where: {
        id: { in: uniqueBookIds },
      },
      select: {
        id: true,
      },
    });

    const validBookIds = existingBooks.map((book) => book.id);

    if (validBookIds.length > 0) {
      await this.prisma.readingListItem.createMany({
        data: validBookIds.map((bookId) => ({
          userId,
          bookId,
        })),
        skipDuplicates: true,
      });
    }

    return this.findAll(userId);
  }
}
