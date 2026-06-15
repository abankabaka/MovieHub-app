import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWatchHistoryDto } from './dto/create-watch-history.dto';
import { UpdateWatchHistoryDto } from './dto/update-watch-history.dto';

@Injectable()
export class WatchHistoryService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createWatchHistoryDto: CreateWatchHistoryDto) {
    return this.prisma.watchHistory.upsert({
      where: {
        userId_movieId: {
          userId,
          movieId: createWatchHistoryDto.movieId,
        },
      },
      update: {
        progress: createWatchHistoryDto.progress,
        completed: createWatchHistoryDto.completed,
      },
      create: {
        userId,
        ...createWatchHistoryDto,
      },
      include: {
        movie: true,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.watchHistory.findMany({
      where: { userId },
      include: {
        movie: {
          include: {
            category: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findOne(userId: string, movieId: string) {
    return this.prisma.watchHistory.findUnique({
      where: {
        userId_movieId: {
          userId,
          movieId,
        },
      },
      include: {
        movie: true,
      },
    });
  }

  async update(userId: string, movieId: string, updateWatchHistoryDto: UpdateWatchHistoryDto) {
    return this.prisma.watchHistory.update({
      where: {
        userId_movieId: {
          userId,
          movieId,
        },
      },
      data: updateWatchHistoryDto,
      include: {
        movie: true,
      },
    });
  }

  async remove(userId: string, movieId: string) {
    return this.prisma.watchHistory.delete({
      where: {
        userId_movieId: {
          userId,
          movieId,
        },
      },
    });
  }

  async getContinueWatching(userId: string) {
    return this.prisma.watchHistory.findMany({
      where: {
        userId,
        completed: false,
      },
      include: {
        movie: {
          include: {
            category: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
      take: 10,
    });
  }
}
