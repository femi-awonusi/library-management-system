
import { Test, TestingModule } from '@nestjs/testing';
import { AdminService } from './admin.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { BorrowRequestsService } from '../borrow-requests/borrow-requests.service.js';
import { vi } from 'vitest';

describe('AdminService', () => {
  let service: AdminService;

  const prismaMock = {
    borrowRequest: {
      findMany: vi.fn(),
    },
    booking: {
      findMany: vi.fn(),
    },
  };

  const borrowRequestsServiceMock = {
    updateStatus: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
        {
          provide: BorrowRequestsService,
          useValue: borrowRequestsServiceMock,
        },
      ],
    }).compile();

    service = module.get<AdminService>(AdminService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should retrieve all borrow requests', async () => {
    const requests = [{ id: 1 }, { id: 2 }];
    prismaMock.borrowRequest.findMany.mockResolvedValue(requests);

    const result = await service.findAllBorrowRequests();

    expect(result).toEqual(requests);
    expect(prismaMock.borrowRequest.findMany).toHaveBeenCalledOnce();
  });

  it('should delegate borrow request status updates', async () => {
    const updateDto = { status: 'APPROVED' } as any;
    const updatedRequest = { id: 1, status: 'APPROVED' };

    borrowRequestsServiceMock.updateStatus.mockResolvedValue(updatedRequest);

    const result = await service.updateBorrowRequest(1, updateDto);

    expect(result).toEqual(updatedRequest);
    expect(borrowRequestsServiceMock.updateStatus).toHaveBeenCalledWith(
      1,
      updateDto,
    );
  });

  it('should retrieve all bookings', async () => {
    const bookings = [{ id: 1 }, { id: 2 }];
    prismaMock.booking.findMany.mockResolvedValue(bookings);

    const result = await service.findAllBookings();

    expect(result).toEqual(bookings);
    expect(prismaMock.booking.findMany).toHaveBeenCalledOnce();
  });
});
