import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { KEUANGAN_UPLOAD_OPTIONS } from '../common/uploads/upload.constants';
import { KeuanganDto } from './dto/keuangan.dto';
import { KeuanganOwnerGuard } from './guards/keuangan-owner.guard';
import { KeuanganService } from './keuangan.service';

@Controller('v1/keuangans')
@UseGuards(JwtAuthGuard)
export class KeuanganController {
  constructor(private readonly keuanganService: KeuanganService) {}

  @Get()
  index(@Req() request: Request, @CurrentUser() user: AuthenticatedUser) {
    return this.keuanganService.index(request, user);
  }

  @Post()
  @UseInterceptors(FileInterceptor('bukti', KEUANGAN_UPLOAD_OPTIONS))
  create(
    @Body() dto: KeuanganDto,
    @UploadedFile() bukti: Express.Multer.File | undefined,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.keuanganService.create(dto, bukti, user);
  }

  @Get(':id')
  @UseGuards(KeuanganOwnerGuard)
  show(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.keuanganService.show(id, user);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(KeuanganOwnerGuard)
  @UseInterceptors(FileInterceptor('bukti', KEUANGAN_UPLOAD_OPTIONS))
  updatePut(
    @Param('id') id: string,
    @Body() dto: KeuanganDto,
    @UploadedFile() bukti: Express.Multer.File | undefined,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.keuanganService.update(id, dto, bukti, user);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(KeuanganOwnerGuard)
  @UseInterceptors(FileInterceptor('bukti', KEUANGAN_UPLOAD_OPTIONS))
  updatePatch(
    @Param('id') id: string,
    @Body() dto: KeuanganDto,
    @UploadedFile() bukti: Express.Multer.File | undefined,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.keuanganService.update(id, dto, bukti, user);
  }

  @Post(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(KeuanganOwnerGuard)
  @UseInterceptors(FileInterceptor('bukti', KEUANGAN_UPLOAD_OPTIONS))
  updatePost(
    @Param('id') id: string,
    @Body() dto: KeuanganDto,
    @UploadedFile() bukti: Express.Multer.File | undefined,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.keuanganService.update(id, dto, bukti, user);
  }

  @Delete(':id')
  @UseGuards(KeuanganOwnerGuard)
  destroy(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.keuanganService.destroy(id, user);
  }
}
