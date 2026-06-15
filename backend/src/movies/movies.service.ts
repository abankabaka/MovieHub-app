import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';

@Injectable()
export class MoviesService {
  constructor(private prisma: PrismaService) {}

  async create(createMovieDto: CreateMovieDto) {
    return this.prisma.movie.create({
      data: createMovieDto,
      include: {
        category: true,
      },
    });
  }

  async findAll(params?: {
    skip?: number;
    take?: number;
    category?: string;
    search?: string;
    trending?: boolean;
    featured?: boolean;
  }) {
    const { skip = 0, take = 20, category, search, trending, featured } = params || {};

    const where: any = {};

    if (category) {
      where.category = {
        slug: category,
      };
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (trending) {
      where.isTrending = true;
    }

    if (featured) {
      where.isFeatured = true;
    }

    const [movies, total] = await Promise.all([
      this.prisma.movie.findMany({
        where,
        skip,
        take,
        include: {
          category: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.movie.count({ where }),
    ]);

    return {
      movies,
      total,
      skip,
      take,
    };
  }

  async findOne(id: string) {
    const movie = await this.prisma.movie.findUnique({
      where: { id },
      include: {
        category: true,
      },
    });

    if (!movie) {
      throw new NotFoundException('Movie not found');
    }

    // Increment view count
    await this.prisma.movie.update({
      where: { id },
      data: { views: { increment: 1 } },
    });

    return movie;
  }

  async findRelated(id: string) {
    const movie = await this.prisma.movie.findUnique({
      where: { id },
      select: { categoryId: true, genre: true },
    });

    if (!movie) {
      throw new NotFoundException('Movie not found');
    }

    return this.prisma.movie.findMany({
      where: {
        id: { not: id },
        OR: [
          { categoryId: movie.categoryId },
          { genre: { hasSome: movie.genre } },
        ],
      },
      take: 6,
      include: {
        category: true,
      },
    });
  }

  async update(id: string, updateMovieDto: UpdateMovieDto) {
    return this.prisma.movie.update({
      where: { id },
      data: updateMovieDto,
      include: {
        category: true,
      },
    });
  }

  async remove(id: string) {
    return this.prisma.movie.delete({
      where: { id },
    });
  }
}
