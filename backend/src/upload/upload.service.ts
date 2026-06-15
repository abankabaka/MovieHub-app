import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class UploadService {
  private uploadDir: string;
  private baseUrl: string;

  constructor(private configService: ConfigService) {
    // Use local storage for development
    this.uploadDir = path.join(process.cwd(), 'uploads');
    const port = this.configService.get<string>('PORT') || '3001';
    this.baseUrl = `http://localhost:${port}/uploads`;

    // Ensure upload directories exist
    const dirs = ['thumbnails', 'backdrops', 'avatars', 'videos'];
    for (const dir of dirs) {
      const dirPath = path.join(this.uploadDir, dir);
      if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
      }
    }
  }

  async uploadImage(file: Express.Multer.File, type: 'thumbnail' | 'backdrop' | 'avatar') {
    try {
      if (!file || !file.buffer) {
        throw new BadRequestException('No file data received');
      }

      const ext = path.extname(file.originalname) || '.jpg';
      const filename = `${uuidv4()}${ext}`;
      const subDir = `${type}s`;
      const filePath = path.join(this.uploadDir, subDir, filename);

      fs.writeFileSync(filePath, file.buffer);

      return {
        url: `${this.baseUrl}/${subDir}/${filename}`,
        key: `${subDir}/${filename}`,
      };
    } catch (error) {
      console.error('Image upload error:', error);
      if (error instanceof BadRequestException) throw error;
      throw new BadRequestException(`Failed to upload image: ${error.message}`);
    }
  }

  async uploadVideo(file: Express.Multer.File) {
    try {
      if (!file || !file.buffer) {
        throw new BadRequestException('No file data received');
      }

      const ext = path.extname(file.originalname) || '.mp4';
      const filename = `${uuidv4()}${ext}`;
      const filePath = path.join(this.uploadDir, 'videos', filename);

      fs.writeFileSync(filePath, file.buffer);

      return {
        url: `${this.baseUrl}/videos/${filename}`,
        key: `videos/${filename}`,
      };
    } catch (error) {
      console.error('Video upload error:', error);
      if (error instanceof BadRequestException) throw error;
      throw new BadRequestException(`Failed to upload video: ${error.message}`);
    }
  }

  async deleteFile(key: string) {
    try {
      const filePath = path.join(this.uploadDir, key);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      return { success: true };
    } catch (error) {
      throw new BadRequestException('Failed to delete file');
    }
  }
}
