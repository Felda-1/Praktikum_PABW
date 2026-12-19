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
import { BUSINESS_UPLOAD_OPTIONS } from '../common/uploads/upload.constants';
import { BusinessesService } from './businesses.service';
import { BusinessDto } from './dto/business.dto';
import { BusinessOwnerGuard } from './guards/business-owner.guard';

@Controller('v1/businesses')
@UseGuards(JwtAuthGuard)
export class BusinessesController {
  constructor(private readonly businessesService: BusinessesService) {}

  @Get()
  index(@Req() request: Request, @CurrentUser() user: AuthenticatedUser) {
    return this.businessesService.index(request, user);
  }

  @Post()
  @UseInterceptors(FileInterceptor('foto', BUSINESS_UPLOAD_OPTIONS))
  create(
    @Body() dto: BusinessDto,
    @UploadedFile() foto: Express.Multer.File | undefined,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.businessesService.create(dto, foto, user);
  }

  @Get(':id')
  @UseGuards(BusinessOwnerGuard)
  show(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.businessesService.show(id, user);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(BusinessOwnerGuard)
  @UseInterceptors(FileInterceptor('foto', BUSINESS_UPLOAD_OPTIONS))
  updatePut(
    @Param('id') id: string,
    @Body() dto: BusinessDto,
    @UploadedFile() foto: Express.Multer.File | undefined,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.businessesService.update(id, dto, foto, user);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(BusinessOwnerGuard)
  @UseInterceptors(FileInterceptor('foto', BUSINESS_UPLOAD_OPTIONS))
  updatePatch(
    @Param('id') id: string,
    @Body() dto: BusinessDto,
    @UploadedFile() foto: Express.Multer.File | undefined,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.businessesService.update(id, dto, foto, user);
  }

  @Post(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(BusinessOwnerGuard)
  @UseInterceptors(FileInterceptor('foto', BUSINESS_UPLOAD_OPTIONS))
  updatePost(
    @Param('id') id: string,
    @Body() dto: BusinessDto,
    @UploadedFile() foto: Express.Multer.File | undefined,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.businessesService.update(id, dto, foto, user);
  }

  @Delete(':id')
  @UseGuards(BusinessOwnerGuard)
  destroy(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.businessesService.destroy(id, user);
  }
}
