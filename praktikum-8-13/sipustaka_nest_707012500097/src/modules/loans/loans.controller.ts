import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { getBaseUrl } from '../../common/utils/response.util.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import type { User } from '../users/entities/user.entity.js';
import { LoanPayloadDto } from './dto/loan-payload.dto.js';
import { LoanOwnerGuard } from './guards/loan-owner.guard.js';
import { LoansService } from './loans.service.js';

@Controller('loans')
export class LoansController {
  constructor(private readonly loansService: LoansService) {}

  @Get()
  @UseGuards(AuthGuard)
  async index(
    @CurrentUser() user: User,
    @Req() request: Request,
    @Query('page') page?: string,
  ) {
    const parsedPage = Number.parseInt(typeof page === 'string' ? page : '1', 10);
    const currentPage = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    return this.loansService.list(user.id, currentPage, getBaseUrl(request));
  }

  @Post()
  @UseGuards(AuthGuard)
  async store(
    @CurrentUser() user: User,
    @Body() dto: LoanPayloadDto,
    @Req() request: Request,
  ) {
    return {
      message: 'Peminjaman berhasil ditambahkan.',
      data: await this.loansService.create(user.id, dto, getBaseUrl(request)),
    };
  }

  @Get(':id')
  @UseGuards(AuthGuard, LoanOwnerGuard)
  async show(
    @CurrentUser() user: User,
    @Param('id', ParseIntPipe) id: number,
    @Req() request: Request,
  ) {
    return {
      message: 'Detail peminjaman berhasil diambil.',
      data: await this.loansService.show(user.id, id, getBaseUrl(request)),
    };
  }

  @Patch(':id')
  @UseGuards(AuthGuard, LoanOwnerGuard)
  async update(
    @CurrentUser() user: User,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: LoanPayloadDto,
    @Req() request: Request,
  ) {
    return {
      message: 'Peminjaman berhasil diperbarui.',
      data: await this.loansService.update(user.id, id, dto, getBaseUrl(request)),
    };
  }

  @Put(':id')
  @UseGuards(AuthGuard, LoanOwnerGuard)
  async replace(
    @CurrentUser() user: User,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: LoanPayloadDto,
    @Req() request: Request,
  ) {
    return {
      message: 'Peminjaman berhasil diperbarui.',
      data: await this.loansService.update(user.id, id, dto, getBaseUrl(request)),
    };
  }

  @Delete(':id')
  @UseGuards(AuthGuard, LoanOwnerGuard)
  async destroy(@CurrentUser() user: User, @Param('id', ParseIntPipe) id: number) {
    await this.loansService.destroy(user.id, id);
    return { message: 'Peminjaman berhasil dihapus.' };
  }
}
