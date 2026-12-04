import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ReviewsService } from './reviews.service.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

interface AuthenticatedRequest {
  user: {
    id: number;
    email: string;
    role: string;
  };
}

@Controller('books/:bookId/reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get()
  findByBook(@Param('bookId', ParseIntPipe) bookId: number) {
    return this.reviewsService.findByBook(bookId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Param('bookId', ParseIntPipe) bookId: number,
    @Body() dto: CreateReviewDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.reviewsService.create(req.user.id, bookId, dto);
  }

  @Patch()
  @UseGuards(JwtAuthGuard)
  update(
    @Param('bookId', ParseIntPipe) bookId: number,
    @Body() dto: CreateReviewDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.reviewsService.update(req.user.id, bookId, dto);
  }

  @Delete()
  @UseGuards(JwtAuthGuard)
  remove(
    @Param('bookId', ParseIntPipe) bookId: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.reviewsService.remove(req.user.id, bookId);
  }
}