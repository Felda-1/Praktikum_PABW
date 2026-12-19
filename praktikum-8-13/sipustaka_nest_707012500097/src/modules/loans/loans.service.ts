import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ValidationException } from '../../common/exceptions/validation.exception.js';
import type { LoanResource } from '../../common/interfaces/api-response.interface.js';
import { buildPaginatedResponse } from '../../common/utils/response.util.js';
import { serializeLoan } from '../../common/utils/resource.serializer.js';
import { Book } from '../books/entities/book.entity.js';
import { LoanPayloadDto } from './dto/loan-payload.dto.js';
import { Loan } from './entities/loan.entity.js';

@Injectable()
export class LoansService {
  constructor(
    @InjectRepository(Loan)
    private readonly loanRepository: Repository<Loan>,
    @InjectRepository(Book)
    private readonly bookRepository: Repository<Book>,
  ) {}

  async list(userId: number, page: number, baseUrl: string) {
    const perPage = 10;
    const [loans, total] = await this.loanRepository
      .createQueryBuilder('loan')
      .leftJoinAndSelect('loan.book', 'book')
      .where('loan.user_id = :userId', { userId })
      .orderBy('loan.created_at', 'DESC')
      .addOrderBy('loan.id', 'DESC')
      .skip((page - 1) * perPage)
      .take(perPage)
      .getManyAndCount();

    const resources = loans.map((loan) => serializeLoan(loan, baseUrl));
    return buildPaginatedResponse(resources, total, page, perPage, baseUrl, '/api/loans');
  }

  async show(userId: number, id: number, baseUrl: string): Promise<LoanResource> {
    const loan = await this.findOwnedLoan(userId, id);
    return serializeLoan(loan, baseUrl);
  }

  async create(userId: number, dto: LoanPayloadDto, baseUrl: string): Promise<LoanResource> {
    await this.validateLoanPayload(dto);

    const loan = this.loanRepository.create({
      book_id: dto.book_id,
      user_id: userId,
      tanggal_pinjam: dto.tanggal_pinjam,
      tanggal_kembali: dto.tanggal_kembali,
      status: dto.status,
    });
    const saved = await this.loanRepository.save(loan);
    const reloaded = await this.findLoanById(saved.id);
    return serializeLoan(reloaded, baseUrl);
  }

  async update(
    userId: number,
    id: number,
    dto: LoanPayloadDto,
    baseUrl: string,
  ): Promise<LoanResource> {
    const loan = await this.findOwnedLoan(userId, id);
    await this.validateLoanPayload(dto);

    loan.book_id = dto.book_id;
    loan.tanggal_pinjam = dto.tanggal_pinjam;
    loan.tanggal_kembali = dto.tanggal_kembali;
    loan.status = dto.status;
    await this.loanRepository.save(loan);

    const reloaded = await this.findLoanById(loan.id);
    return serializeLoan(reloaded, baseUrl);
  }

  async destroy(userId: number, id: number): Promise<void> {
    const loan = await this.findOwnedLoan(userId, id);
    await this.loanRepository.remove(loan);
  }

  private async findLoanById(id: number): Promise<Loan> {
    const loan = await this.loanRepository.findOne({
      where: { id },
      relations: { book: true },
    });
    if (!loan) {
      throw new NotFoundException('Peminjaman tidak ditemukan.');
    }
    return loan;
  }

  private async findOwnedLoan(userId: number, id: number): Promise<Loan> {
    const loan = await this.findLoanById(id);
    if (loan.user_id !== userId) {
      throw new ForbiddenException('Anda tidak berhak mengakses peminjaman milik pengguna lain.');
    }
    return loan;
  }

  private async validateLoanPayload(dto: LoanPayloadDto): Promise<void> {
    const errors: Record<string, string[]> = {};
    const book = await this.bookRepository.findOne({ where: { id: dto.book_id } });
    if (!book) {
      errors.book_id = ['Buku yang dipilih tidak ditemukan.'];
    }

    if (dto.status === 'Dikembalikan' && !dto.tanggal_kembali) {
      errors.tanggal_kembali = ['Tanggal kembali wajib diisi jika status Dikembalikan.'];
    } else if (dto.tanggal_kembali) {
      const pinjam = new Date(dto.tanggal_pinjam).getTime();
      const kembali = new Date(dto.tanggal_kembali).getTime();
      if (Number.isFinite(pinjam) && Number.isFinite(kembali) && kembali < pinjam) {
        errors.tanggal_kembali = ['Tanggal kembali tidak boleh sebelum tanggal pinjam.'];
      }
    }

    if (Object.keys(errors).length > 0) {
      throw new ValidationException(errors);
    }
  }
}
