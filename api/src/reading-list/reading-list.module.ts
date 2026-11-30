
import { Module } from '@nestjs/common';
import { ReadingListController } from './reading-list.controller.js';
import { ReadingListService } from './reading-list.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  imports: [PrismaModule],
  controllers: [ReadingListController],
  providers: [ReadingListService],
})
export class ReadingListModule {}
