
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { BorrowStatus } from '../generated/prisma/enums.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { calculateFine } from './fine-calculator.js';

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: { book: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const readingListItem = await this.prisma.readingListItem.findUnique({
      where: {
        userId_bookId: {
          userId,
          bookId: dto.bookId,
        },
      },
    });

    if (!readingListItem) {
      throw new BadRequestException(
        'This book is not in your reading list',
      );
    }

    const existingRequest = await this.prisma.borrowRequest.findFirst({
      where: {
        userId,
        bookId: dto.bookId,
        status: {
          in: [BorrowStatus.PENDING, BorrowStatus.APPROVED],
        },
      },
    });

    if (existingRequest) {
      throw new BadRequestException(
        'You already have an active request for this book',
      );
    }

    const requestDate = new Date();
    const dueDate = new Date(requestDate);
    dueDate.setDate(dueDate.getDate() + 14);

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: dto.bookId,
        requestDate,
        dueDate,
      },
      include: { book: true },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw new NotFoundException('Borrow request not found');
    }

    const updateData: {
      status: BorrowStatus;
      returnDate?: Date;
      fineAmount?: number;
    } = {
      status: dto.status,
    };

    if (dto.status === BorrowStatus.RETURNED) {
      if (request.status !== BorrowStatus.APPROVED) {
        throw new BadRequestException(
          'Only approved borrow requests can be returned',
        );
      }

      const returnDate = new Date();
      const ratePerDay = Number(
        process.env.FINE_RATE_PER_DAY ?? 5,
      );

      if (!Number.isFinite(ratePerDay) || ratePerDay < 0) {
        throw new BadRequestException('Invalid fine rate configuration');
      }

      updateData.returnDate = returnDate;
      updateData.fineAmount = calculateFine(
        request.dueDate,
        returnDate,
        ratePerDay,
      );
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: updateData,
      include: {
  book: true,
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  },
},
    });
  }
}
