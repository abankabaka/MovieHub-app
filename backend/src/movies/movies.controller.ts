import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { MoviesService } from './movies.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('movies')
@Controller('movies')
export class MoviesController {
  constructor(private moviesService: MoviesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new movie (Admin only)' })
  async create(@Body() createMovieDto: CreateMovieDto) {
    return this.moviesService.create(createMovieDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all movies with pagination and filters' })
  @ApiQuery({ name: 'skip', required: false, type: Number })
  @ApiQuery({ name: 'take', required: false, type: Number })
  @ApiQuery({ name: 'category', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'trending', required: false, type: Boolean })
  @ApiQuery({ name: 'featured', required: false, type: Boolean })
  async findAll(
    @Query('skip') skip?: string,
    @Query('take') take?: string,
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('trending') trending?: string,
    @Query('featured') featured?: string,
  ) {
    return this.moviesService.findAll({
      skip: skip ? parseInt(skip) : undefined,
      take: take ? parseInt(take) : undefined,
      category,
      search,
      trending: trending === 'true',
      featured: featured === 'true',
    });
  }

  @Get('trending')
  @ApiOperation({ summary: 'Get trending movies' })
  async getTrending() {
    return this.moviesService.findAll({ trending: true, take: 10 });
  }

  @Get('featured')
  @ApiOperation({ summary: 'Get featured movies' })
  async getFeatured() {
    return this.moviesService.findAll({ featured: true, take: 5 });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single movie by ID' })
  async findOne(@Param('id') id: string) {
    return this.moviesService.findOne(id);
  }

  @Get(':id/related')
  @ApiOperation({ summary: 'Get related movies' })
  async findRelated(@Param('id') id: string) {
    return this.moviesService.findRelated(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a movie (Admin only)' })
  async update(@Param('id') id: string, @Body() updateMovieDto: UpdateMovieDto) {
    return this.moviesService.update(id, updateMovieDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a movie (Admin only)' })
  async remove(@Param('id') id: string) {
    return this.moviesService.remove(id);
  }
}
