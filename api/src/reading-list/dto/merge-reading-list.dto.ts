import {
  IsArray,
  IsInt,
  Min,
} from 'class-validator';

export class MergeReadingListDto {
  @IsArray()
  @IsInt({ each: true })
  @Min(1, { each: true })
  bookIds: number[];
}