import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Request } from 'express';
import { Repository } from 'typeorm';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import {
  buildPaginatedResponse,
  PaginatedResponse,
  resolveCurrentPage,
  resolveRequestPath,
} from '../common/pagination/paginate';
import { StorageService } from '../common/storage/storage.service';
import { UploadValidationService } from '../common/uploads/upload-validation.service';
import { ValidationFailedException } from '../common/exceptions/validation-failed.exception';
import { parsePositiveId } from '../common/validation/parse-id';
import { Business } from '../businesses/entities/business.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { KeuanganDto } from './dto/keuangan.dto';
import { KeuanganResponse, serializeKeuangan } from './keuangan.serializer';

const PER_PAGE = 10;

@Injectable()
export class KeuanganService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionsRepository: Repository<Transaction>,
    @InjectRepository(Business)
    private readonly businessesRepository: Repository<Business>,
    private readonly storageService: StorageService,
    private readonly uploadValidationService: UploadValidationService,
  ) {}

  async index(
    request: Request,
    user: AuthenticatedUser,
  ): Promise<PaginatedResponse<KeuanganResponse>> {
    const page = resolveCurrentPage(request);
    const queryBuilder =
      this.transactionsRepository.createQueryBuilder('keuangan');

    if (user.role === 'admin') {
      queryBuilder.leftJoinAndSelect('keuangan.business', 'business');
    } else {
      queryBuilder
        .innerJoinAndSelect('keuangan.business', 'business')
        .where('business.user_id = :userId', { userId: user.id });
    }

    queryBuilder
      .orderBy('keuangan.tanggal', 'DESC')
      .addOrderBy('keuangan.id', 'DESC')
      .skip((page - 1) * PER_PAGE)
      .take(PER_PAGE);

    const [keuangan, total] = await queryBuilder.getManyAndCount();

    return buildPaginatedResponse({
      data: keuangan.map((item) =>
        serializeKeuangan(item, this.storageService),
      ),
      total,
      currentPage: page,
      perPage: PER_PAGE,
      path: resolveRequestPath(request),
    });
  }

  async create(
    dto: KeuanganDto,
    bukti: Express.Multer.File | undefined,
    user: AuthenticatedUser,
  ): Promise<{ message: string; data: KeuanganResponse }> {
    const business = await this.resolveBusinessForWrite(dto.business_id, user);
    const upload = this.uploadValidationService.validateKeuanganBukti(
      bukti,
      true,
    );
    if (!upload || !bukti) {
      throw new ValidationFailedException({
        bukti: ['Berkas bukti wajib diunggah.'],
      });
    }

    const buktiPath = await this.storageService.save(
      bukti,
      'keuangan',
      upload.extension,
    );

    try {
      const keuangan = this.transactionsRepository.create({
        businessId: business.id,
        jenis: dto.jenis as Transaction['jenis'],
        kategori: dto.kategori,
        jumlah: dto.jumlah,
        tanggal: this.normalizeTanggal(dto.tanggal),
        keterangan: dto.keterangan,
        bukti: buktiPath,
      });
      await this.transactionsRepository.save(keuangan);
      keuangan.business = business;

      return {
        message: 'Transaksi keuangan berhasil ditambahkan.',
        data: serializeKeuangan(keuangan, this.storageService),
      };
    } catch (error) {
      await this.storageService.delete(buktiPath);
      throw error;
    }
  }

  async show(
    rawId: string,
    user: AuthenticatedUser,
  ): Promise<{ message: string; data: KeuanganResponse }> {
    const keuangan = await this.findKeuanganWithBusiness(rawId);
    this.assertOwner(keuangan, user, false);

    return {
      message: 'Detail transaksi keuangan berhasil diambil.',
      data: serializeKeuangan(keuangan, this.storageService),
    };
  }

  async update(
    rawId: string,
    dto: KeuanganDto,
    bukti: Express.Multer.File | undefined,
    user: AuthenticatedUser,
  ): Promise<{ message: string; data: KeuanganResponse }> {
    const id = parsePositiveId(rawId);
    if (id === null) {
      throw new NotFoundException('Transaksi keuangan tidak ditemukan.');
    }

    const keuangan = await this.transactionsRepository.findOne({
      where: { id },
      relations: { business: true },
    });
    if (!keuangan) {
      throw new NotFoundException('Transaksi keuangan tidak ditemukan.');
    }
    this.assertOwner(keuangan, user, true);

    const business = await this.resolveBusinessForWrite(dto.business_id, user);
    const upload = this.uploadValidationService.validateKeuanganBukti(
      bukti,
      false,
    );

    let newBuktiPath: string | null = null;
    if (upload && bukti) {
      newBuktiPath = await this.storageService.save(
        bukti,
        'keuangan',
        upload.extension,
      );
    }

    const oldBukti = keuangan.bukti;

    try {
      keuangan.businessId = business.id;
      keuangan.jenis = dto.jenis as Transaction['jenis'];
      keuangan.kategori = dto.kategori;
      keuangan.jumlah = dto.jumlah;
      keuangan.tanggal = this.normalizeTanggal(dto.tanggal);
      keuangan.keterangan = dto.keterangan;
      if (newBuktiPath) {
        keuangan.bukti = newBuktiPath;
      }

      await this.transactionsRepository.save(keuangan);
    } catch (error) {
      if (newBuktiPath) {
        await this.storageService.delete(newBuktiPath);
      }
      throw error;
    }

    if (newBuktiPath && oldBukti) {
      await this.storageService.delete(oldBukti);
    }

    const updated = await this.findKeuanganWithBusiness(String(id));
    return {
      message: 'Transaksi keuangan berhasil diperbarui.',
      data: serializeKeuangan(updated, this.storageService),
    };
  }

  async destroy(
    rawId: string,
    user: AuthenticatedUser,
  ): Promise<{ message: string }> {
    const id = parsePositiveId(rawId);
    if (id === null) {
      throw new NotFoundException('Transaksi keuangan tidak ditemukan.');
    }

    const keuangan = await this.transactionsRepository.findOne({
      where: { id },
      relations: { business: true },
    });
    if (!keuangan) {
      throw new NotFoundException('Transaksi keuangan tidak ditemukan.');
    }
    this.assertOwner(keuangan, user, false);

    const buktiPath = keuangan.bukti;
    await this.transactionsRepository.delete({ id });
    await this.storageService.delete(buktiPath);

    return { message: 'Transaksi keuangan berhasil dihapus.' };
  }

  private async findKeuanganWithBusiness(rawId: string): Promise<Transaction> {
    const id = parsePositiveId(rawId);
    if (id === null) {
      throw new NotFoundException('Transaksi keuangan tidak ditemukan.');
    }

    const keuangan = await this.transactionsRepository.findOne({
      where: { id },
      relations: { business: true },
    });
    if (!keuangan) {
      throw new NotFoundException('Transaksi keuangan tidak ditemukan.');
    }

    return keuangan;
  }

  private assertOwner(
    keuangan: Transaction,
    user: AuthenticatedUser,
    isUpdate: boolean,
  ): void {
    if (user.role === 'admin' || keuangan.business?.userId === user.id) {
      return;
    }

    throw new ForbiddenException(
      isUpdate
        ? 'This action is unauthorized.'
        : 'Anda tidak berhak mengakses transaksi milik pengguna lain.',
    );
  }

  private async resolveBusinessForWrite(
    businessId: number,
    user: AuthenticatedUser,
  ): Promise<Business> {
    const business = await this.businessesRepository.findOne({
      where: { id: businessId },
    });

    if (!business) {
      throw new ValidationFailedException({
        business_id: ['Usaha tidak ditemukan.'],
      });
    }

    if (user.role !== 'admin' && business.userId !== user.id) {
      throw new ForbiddenException('This action is unauthorized.');
    }

    return business;
  }

  private normalizeTanggal(value: string): string {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return value;
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new ValidationFailedException({
        tanggal: ['Tanggal tidak valid.'],
      });
    }

    return date.toISOString().slice(0, 10);
  }
}
