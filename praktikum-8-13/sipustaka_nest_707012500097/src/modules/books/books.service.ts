import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes } from 'node:crypto';
import { access, mkdir, unlink, writeFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { Brackets, Repository } from 'typeorm';
import { ValidationException } from '../../common/exceptions/validation.exception.js';
import type { BookResource } from '../../common/interfaces/api-response.interface.js';
import { buildPaginatedResponse } from '../../common/utils/response.util.js';
import { serializeBook } from '../../common/utils/resource.serializer.js';
import { BookPayloadDto } from './dto/book-payload.dto.js';
import { Book } from './entities/book.entity.js';

export const MAX_COVER_SIZE = 2 * 1024 * 1024;
const ALLOWED_COVER_MIMES = new Set(['image/jpeg', 'image/jpg', 'image/png']);

function hasJpegSignature(buffer: Buffer): boolean {
  return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
}

function hasPngSignature(buffer: Buffer): boolean {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  return buffer.length >= signature.length && signature.every((byte, index) => buffer[index] === byte);
}

@Injectable()
export class BooksService {
  private readonly storageRoot = resolve(process.cwd(), 'storage', 'private');

  constructor(
    @InjectRepository(Book)
    private readonly bookRepository: Repository<Book>,
  ) {}

  async list(q: string, page: number, baseUrl: string) {
    const perPage = 10;
    const builder = this.bookRepository.createQueryBuilder('book');

    if (q !== '') {
      builder.where(
        new Brackets((sub) => {
          sub
            .where('book.judul LIKE :q', { q: `%${q}%` })
            .orWhere('book.penulis LIKE :q', { q: `%${q}%` })
            .orWhere('book.penerbit LIKE :q', { q: `%${q}%` });
        }),
      );
    }

    builder
      .orderBy('book.created_at', 'DESC')
      .addOrderBy('book.id', 'DESC')
      .skip((page - 1) * perPage)
      .take(perPage);

    const [books, total] = await builder.getManyAndCount();
    const resources = books.map((book) => serializeBook(book, baseUrl));
    return buildPaginatedResponse(resources, total, page, perPage, baseUrl, '/api/books', {
      q: q || undefined,
    });
  }

  async findOne(id: number): Promise<Book> {
    const book = await this.bookRepository.findOne({ where: { id } });
    if (!book) {
      throw new NotFoundException('Buku tidak ditemukan.');
    }
    return book;
  }

  async show(id: number, baseUrl: string): Promise<BookResource> {
    const book = await this.findOne(id);
    return serializeBook(book, baseUrl);
  }

  async create(dto: BookPayloadDto, file: Express.Multer.File | undefined, baseUrl: string) {
    let cover: string | null = null;
    if (file) {
      this.validateCover(file);
      cover = await this.storeCover(file);
    }

    try {
      const book = this.bookRepository.create({
        judul: dto.judul,
        penulis: dto.penulis,
        penerbit: dto.penerbit,
        tahun_terbit: dto.tahun_terbit,
        stok: dto.stok,
        cover,
      });
      const saved = await this.bookRepository.save(book);
      return serializeBook(saved, baseUrl);
    } catch (error) {
      if (cover) await this.deleteCover(cover);
      throw error;
    }
  }

  async update(
    id: number,
    dto: BookPayloadDto,
    file: Express.Multer.File | undefined,
    baseUrl: string,
  ): Promise<BookResource> {
    const book = await this.findOne(id);
    const oldCover = book.cover;
    let newCover: string | null = null;

    if (file) {
      this.validateCover(file);
      newCover = await this.storeCover(file);
    }

    book.judul = dto.judul;
    book.penulis = dto.penulis;
    book.penerbit = dto.penerbit;
    book.tahun_terbit = dto.tahun_terbit;
    book.stok = dto.stok;
    if (newCover) book.cover = newCover;

    try {
      const saved = await this.bookRepository.save(book);
      if (newCover && oldCover && oldCover !== newCover) {
        await this.deleteCover(oldCover);
      }
      return serializeBook(saved, baseUrl);
    } catch (error) {
      if (newCover) await this.deleteCover(newCover);
      throw error;
    }
  }

  async destroy(id: number): Promise<void> {
    const book = await this.findOne(id);
    await this.bookRepository.remove(book);
    if (book.cover) {
      await this.deleteCover(book.cover);
    }
  }

  async getCoverFile(id: number): Promise<{ path: string; mime: string }> {
    const book = await this.findOne(id);
    if (!book.cover) {
      throw new NotFoundException('Cover tidak ditemukan.');
    }

    const fullPath = resolve(this.storageRoot, book.cover);
    const rootPrefix = `${this.storageRoot}${sep}`;
    if (!fullPath.startsWith(rootPrefix)) {
      throw new NotFoundException('Cover tidak ditemukan.');
    }

    try {
      await access(fullPath);
    } catch {
      throw new NotFoundException('Cover tidak ditemukan.');
    }

    return {
      path: fullPath,
      mime: book.cover.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg',
    };
  }

  private validateCover(file: Express.Multer.File): void {
    if (file.size > MAX_COVER_SIZE) {
      throw new ValidationException({ cover: ['Ukuran cover maksimal 2 MB.'] });
    }

    if (!ALLOWED_COVER_MIMES.has(file.mimetype)) {
      throw new ValidationException({
        cover: ['Cover harus berformat JPG, JPEG, atau PNG.'],
      });
    }

    const validSignature =
      file.mimetype === 'image/png'
        ? hasPngSignature(file.buffer)
        : hasJpegSignature(file.buffer);
    if (!validSignature) {
      throw new ValidationException({ cover: ['Cover harus berupa gambar.'] });
    }
  }

  private async storeCover(file: Express.Multer.File): Promise<string> {
    const extension = file.mimetype === 'image/png' ? 'png' : 'jpg';
    const relativePath = `covers/${Date.now()}-${randomBytes(8).toString('hex')}.${extension}`;
    const absolutePath = resolve(this.storageRoot, relativePath);
    await mkdir(resolve(this.storageRoot, 'covers'), { recursive: true });
    await writeFile(absolutePath, file.buffer);
    return relativePath;
  }

  private async deleteCover(cover: string): Promise<void> {
    const fullPath = resolve(this.storageRoot, cover);
    const rootPrefix = `${this.storageRoot}${sep}`;
    if (!fullPath.startsWith(rootPrefix)) return;
    await unlink(fullPath).catch(() => undefined);
  }
}
