import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request, Response } from 'express';
import { getBaseUrl } from '../../common/utils/response.util.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { BooksService, MAX_COVER_SIZE } from './books.service.js';
import { BookPayloadDto } from './dto/book-payload.dto.js';

@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Get()
  async index(@Req() request: Request, @Query('q') q?: string, @Query('page') page?: string) {
    const search = typeof q === 'string' ? q.trim() : '';
    const parsedPage = Number.parseInt(typeof page === 'string' ? page : '1', 10);
    const currentPage = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    return this.booksService.list(search, currentPage, getBaseUrl(request));
  }

  @Get(':id/cover')
  async cover(@Param('id', ParseIntPipe) id: number, @Res() response: Response) {
    const file = await this.booksService.getCoverFile(id);
    response.setHeader('Content-Type', file.mime);
    response.sendFile(file.path);
  }

  @Get(':id')
  async show(@Param('id', ParseIntPipe) id: number, @Req() request: Request) {
    return {
      message: 'Detail buku berhasil diambil.',
      data: await this.booksService.show(id, getBaseUrl(request)),
    };
  }

  @Post()
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('cover', { limits: { fileSize: MAX_COVER_SIZE, files: 1 } }))
  async store(
    @Body() dto: BookPayloadDto,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Req() request: Request,
  ) {
    return {
      message: 'Buku berhasil ditambahkan.',
      data: await this.booksService.create(dto, file, getBaseUrl(request)),
    };
  }

  @Patch(':id')
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('cover', { limits: { fileSize: MAX_COVER_SIZE, files: 1 } }))
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: BookPayloadDto,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Req() request: Request,
  ) {
    return {
      message: 'Buku berhasil diperbarui.',
      data: await this.booksService.update(id, dto, file, getBaseUrl(request)),
    };
  }

  @Put(':id')
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('cover', { limits: { fileSize: MAX_COVER_SIZE, files: 1 } }))
  async replace(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: BookPayloadDto,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Req() request: Request,
  ) {
    return {
      message: 'Buku berhasil diperbarui.',
      data: await this.booksService.update(id, dto, file, getBaseUrl(request)),
    };
  }

  @Post(':id')
  @HttpCode(200)
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('cover', { limits: { fileSize: MAX_COVER_SIZE, files: 1 } }))
  async updateViaMultipartPost(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: BookPayloadDto,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Req() request: Request,
  ) {
    return {
      message: 'Buku berhasil diperbarui.',
      data: await this.booksService.update(id, dto, file, getBaseUrl(request)),
    };
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  async destroy(@Param('id', ParseIntPipe) id: number) {
    await this.booksService.destroy(id);
    return { message: 'Buku berhasil dihapus.' };
  }
}
