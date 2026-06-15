import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, IsBoolean, IsOptional } from 'class-validator';

export class CreateWatchHistoryDto {
  @ApiProperty({ example: 'movie-id' })
  @IsString()
  movieId: string;

  @ApiProperty({ example: 120, default: 0 })
  @IsInt()
  @IsOptional()
  progress?: number;

  @ApiProperty({ default: false, required: false })
  @IsBoolean()
  @IsOptional()
  completed?: boolean;
}
