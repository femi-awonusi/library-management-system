import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  Request,
} from '@nestjs/common';

import { ReadingListService } from './reading-list.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { AddReadingListItemDto } from './dto/add-reading-list-item.dto.js';
import { MergeReadingListDto } from './dto/merge-reading-list.dto.js';

interface AuthenticatedRequest {
  user: { id: number; email: string; role: string };
}

@Controller('reading-list')
@UseGuards(JwtAuthGuard)
export class ReadingListController {
  constructor(private readonly readingListService: ReadingListService) {}

  @Get()
  findAll(@Request() req: AuthenticatedRequest) {
    return this.readingListService.findAll(req.user.id);
  }

  @Post()
  add(
    @Request() req: AuthenticatedRequest,
    @Body() dto: AddReadingListItemDto,
  ) {
    return this.readingListService.add(req.user.id, dto.bookId);
  }

  @Delete(':bookId')
  remove(
    @Request() req: AuthenticatedRequest,
    @Param('bookId', ParseIntPipe) bookId: number,
  ) {
    return this.readingListService.remove(req.user.id, bookId);
  }

  @Delete()
  clear(@Request() req: AuthenticatedRequest) {
    return this.readingListService.clear(req.user.id);
  }

  @Post('merge')
  merge(
    @Request() req: AuthenticatedRequest,
    @Body() dto: MergeReadingListDto,
  ) {
    return this.readingListService.merge(req.user.id, dto.bookIds);
  }
}