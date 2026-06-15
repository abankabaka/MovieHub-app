import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats() {
    const [
      totalUsers,
      totalMovies,
      totalViews,
      activeUsers,
      recentMovies,
      topMovies,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.movie.count(),
      this.prisma.movie.aggregate({
        _sum: { views: true },
      }),
      this.prisma.user.count({
        where: {
          watchHistory: {
            some: {
              updatedAt: {
                gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
              },
            },
          },
        },
      }),
      this.prisma.movie.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { category: true },
      }),
      this.prisma.movie.findMany({
        take: 5,
        orderBy: { views: 'desc' },
        include: { category: true },
      }),
    ]);

    return {
      totalUsers,
      totalMovies,
      totalViews: totalViews._sum.views || 0,
      activeUsers,
      recentMovies,
      topMovies,
    };
  }

  async getAnalytics(dateRange: string = '7d') {
    const days = parseInt(dateRange) || 7;
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [dailyViews, userGrowth, movieGrowth] = await Promise.all([
      this.prisma.movie.findMany({
        where: {
          updatedAt: { gte: startDate },
        },
        select: {
          views: true,
          updatedAt: true,
        },
      }),
      this.prisma.user.findMany({
        where: {
          createdAt: { gte: startDate },
        },
        select: {
          createdAt: true,
        },
      }),
      this.prisma.movie.findMany({
        where: {
          createdAt: { gte: startDate },
        },
        select: {
          createdAt: true,
        },
      }),
    ]);

    return {
      dailyViews,
      userGrowth,
      movieGrowth,
    };
  }

  async manageUsers(params?: { skip?: number; take?: number }) {
    const { skip = 0, take = 20 } = params || {};

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        skip,
        take,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
          _count: {
            select: {
              watchHistory: true,
              favorites: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count(),
    ]);

    return { users, total, skip, take };
  }

  async manageMovies(params?: { skip?: number; take?: number }) {
    const { skip = 0, take = 20 } = params || {};

    const [movies, total] = await Promise.all([
      this.prisma.movie.findMany({
        skip,
        take,
        include: {
          category: true,
          _count: {
            select: {
              watchHistory: true,
              favorites: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.movie.count(),
    ]);

    return { movies, total, skip, take };
  }
}
