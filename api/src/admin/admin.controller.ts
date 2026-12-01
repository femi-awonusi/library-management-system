
import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';

import { AdminService } from './admin.service.js';
import { UpdateBorrowRequestDto } from '../borrow-requests/dto/update-borrow-request.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('LIBRARIAN')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('borrow-requests')
  findAllBorrowRequests() {
    return this.adminService.findAllBorrowRequests();
  }

  @Patch('borrow-requests/:id')
  updateBorrowRequest(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    return this.adminService.updateBorrowRequest(id, dto);
  }

  @Get('bookings')
  findAllBookings() {
    return this.adminService.findAllBookings();
  }
}
