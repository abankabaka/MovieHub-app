import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { WatchHistoryService } from './watch-history.service';
import { CreateWatchHistoryDto } from './dto/create-watch-history.dto';
import { UpdateWatchHistoryDto } from './dto/update-watch-history.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('watch-history')
@Controller('watch-history')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WatchHistoryController {
  constructor(private watchHistoryService: WatchHistoryService) {}

  @Post()
  @ApiOperation({ summary: 'Create or update watch history' })
  async create(@Request() req, @Body() createWatchHistoryDto: CreateWatchHistoryDto) {
    return this.watchHistoryService.create(req.user.userId, createWatchHistoryDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all watch history for current user' })
  async findAll(@Request() req) {
    return this.watchHistoryService.findAll(req.user.userId);
  }

  @Get('continue-watching')
  @ApiOperation({ summary: 'Get continue watching list' })
  async getContinueWatching(@Request() req) {
    return this.watchHistoryService.getContinueWatching(req.user.userId);
  }

  @Get(':movieId')
  @ApiOperation({ summary: 'Get watch history for a specific movie' })
  async findOne(@Request() req, @Param('movieId') movieId: string) {
    return this.watchHistoryService.findOne(req.user.userId, movieId);
  }

  @Patch(':movieId')
  @ApiOperation({ summary: 'Update watch history' })
  async update(
    @Request() req,
    @Param('movieId') movieId: string,
    @Body() updateWatchHistoryDto: UpdateWatchHistoryDto,
  ) {
    return this.watchHistoryService.update(req.user.userId, movieId, updateWatchHistoryDto);
  }

  @Delete(':movieId')
  @ApiOperation({ summary: 'Delete watch history' })
  async remove(@Request() req, @Param('movieId') movieId: string) {
    return this.watchHistoryService.remove(req.user.userId, movieId);
  }
}
