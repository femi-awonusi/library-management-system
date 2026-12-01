
import {
  IsDateString,
  IsInt,
  IsPositive,
} from 'class-validator';

export class CreateBookingDto {
  @IsInt()
  @IsPositive()
  spaceId: number;

  @IsDateString()
  startTime: string;

  @IsDateString()
  endTime: string;
}
