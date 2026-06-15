import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Action' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'action' })
  @IsString()
  slug: string;

  @ApiProperty({ example: 'Action-packed movies', required: false })
  @IsString()
  @IsOptional()
  description?: string;
}
