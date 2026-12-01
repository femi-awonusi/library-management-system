import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { BorrowRequestsService } from '../borrow-requests/borrow-requests.service.js';
import { UpdateBorrowRequestDto } from '../borrow-requests/dto/update-borrow-request.dto.js';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly borrowRequestsService: BorrowRequestsService,
  ) {}

  findAllBorrowRequests() {
    return this.prisma.borrowRequest.findMany({
      include: {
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
        book: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  updateBorrowRequest(id: number, dto: UpdateBorrowRequestDto) {
    return this.borrowRequestsService.updateStatus(id, dto);
  }

  findAllBookings() {
    return this.prisma.booking.findMany({
      include: {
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
        space: true,
      },
      orderBy: { startTime: 'asc' },
    });
  }
}