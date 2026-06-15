import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, IsArray, IsBoolean, IsOptional, IsEnum, IsNumber } from 'class-validator';

export class CreateMovieDto {
  @ApiProperty({ example: 'The Last Kingdom' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'An epic historical drama series' })
  @IsString()
  description: string;

  @ApiProperty({ example: 'https://example.com/thumbnail.jpg' })
  @IsString()
  thumbnail: string;

  @ApiProperty({ example: 'https://example.com/backdrop.jpg' })
  @IsString()
  backdrop: string;

  @ApiProperty({ example: 'https://example.com/video.mp4' })
  @IsString()
  videoUrl: string;

  @ApiProperty({ example: 'https://example.com/trailer.mp4', required: false })
  @IsString()
  @IsOptional()
  trailerUrl?: string;

  @ApiProperty({ example: 2024 })
  @IsInt()
  year: number;

  @ApiProperty({ example: 8.5 })
  @IsNumber()
  rating: number;

  @ApiProperty({ example: 120 })
  @IsInt()
  duration: number;

  @ApiProperty({ example: ['Action', 'Drama', 'Adventure'] })
  @IsArray()
  @IsString({ each: true })
  genre: string[];

  @ApiProperty({ example: 'English' })
  @IsString()
  language: string;

  @ApiProperty({ example: 'United States' })
  @IsString()
  country: string;

  @ApiProperty({ example: 'category-id' })
  @IsString()
  categoryId: string;

  @ApiProperty({ default: false, required: false })
  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean;

  @ApiProperty({ default: false, required: false })
  @IsBoolean()
  @IsOptional()
  isTrending?: boolean;
}
