import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { FavoritesService } from './favorites.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('favorites')
@Controller('favorites')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class FavoritesController {
  constructor(private favoritesService: FavoritesService) {}

  @Post(':movieId')
  @ApiOperation({ summary: 'Add movie to favorites' })
  async create(@Request() req, @Param('movieId') movieId: string) {
    return this.favoritesService.create(req.user.userId, movieId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all favorites for current user' })
  async findAll(@Request() req) {
    return this.favoritesService.findAll(req.user.userId);
  }

  @Get('check/:movieId')
  @ApiOperation({ summary: 'Check if movie is in favorites' })
  async checkFavorite(@Request() req, @Param('movieId') movieId: string) {
    return this.favoritesService.checkFavorite(req.user.userId, movieId);
  }

  @Delete(':movieId')
  @ApiOperation({ summary: 'Remove movie from favorites' })
  async remove(@Request() req, @Param('movieId') movieId: string) {
    return this.favoritesService.remove(req.user.userId, movieId);
  }
}
