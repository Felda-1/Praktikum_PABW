import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomBytes } from 'crypto';
import { promises as fs } from 'fs';
import * as path from 'path';

export type StorageFolder = 'businesses' | 'keuangan';

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly root: string;
  private readonly appUrl: string;

  constructor(configService: ConfigService) {
    const configuredRoot = configService.get<string>(
      'STORAGE_ROOT',
      '../finbisku/storage/app/public',
    );
    this.root = path.resolve(process.cwd(), configuredRoot);
    this.appUrl = configService
      .get<string>('APP_URL', 'http://localhost:8000')
      .replace(/\/+$/, '');
  }

  getRoot(): string {
    return this.root;
  }

  url(relativePath: string | null | undefined): string | null {
    if (!relativePath) {
      return null;
    }

    const normalized = relativePath.replace(/\\/g, '/').replace(/^\/+/, '');
    return `${this.appUrl}/storage/${normalized}`;
  }

  async save(
    file: Express.Multer.File,
    folder: StorageFolder,
    extension: string,
  ): Promise<string> {
    const directory = path.join(this.root, folder);
    await fs.mkdir(directory, { recursive: true });

    const filename = `${randomBytes(20).toString('hex')}.${extension}`;
    await fs.writeFile(path.join(directory, filename), file.buffer, {
      flag: 'wx',
    });

    return `${folder}/${filename}`;
  }

  async delete(relativePath: string | null | undefined): Promise<void> {
    if (!relativePath) {
      return;
    }

    const absolutePath = path.resolve(this.root, relativePath);
    const rootPrefix = this.root.endsWith(path.sep)
      ? this.root
      : `${this.root}${path.sep}`;

    if (!absolutePath.startsWith(rootPrefix)) {
      return;
    }

    try {
      await fs.unlink(absolutePath);
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code !== 'ENOENT') {
        this.logger.warn(
          `Gagal menghapus file ${relativePath}: ${String(error)}`,
        );
      }
    }
  }

  async deleteMany(paths: Array<string | null | undefined>): Promise<void> {
    for (const relativePath of paths) {
      if (relativePath) {
        await this.delete(relativePath);
      }
    }
  }
}
