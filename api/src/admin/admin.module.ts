
import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller.js';
import { AdminService } from './admin.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { BorrowRequestsModule } from '../borrow-requests/borrow-requests.module.js';

@Module({
  imports: [PrismaModule, AuthModule, BorrowRequestsModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
