# SiPustaka Nest API (Praktikum 13 — Tahap 2)

Backend REST API SiPustaka berbasis NestJS sebagai pengganti Laravel API. Kontrak endpoint, field, format JSON, pagination, dan autentikasi Bearer token dipertahankan agar frontend React SiPustaka cukup mengganti `VITE_API_URL`.

## Stack

- Node.js v25.7.0, npm 11.13.0
- NestJS 12.0.1 (ESM)
- TypeORM 1.1.4 + MySQL (`mysql2` 3.27.0)
- MySQL 8.4.3
- `@nestjs/config` 12.1.1
- `class-validator` 0.15.1, `class-transformer` 0.5.1
- `bcryptjs` untuk hash password
- TypeScript 6.0.2

## Struktur

```text
src/
  app.module.ts
  main.ts
  config/typeorm.config.ts
  common/
    decorators/current-user.decorator.ts
    decorators/current-token.decorator.ts
    exceptions/validation.exception.ts
    filters/laravel-exception.filter.ts
    filters/validation-exception.factory.ts
    interfaces/api-response.interface.ts
    interfaces/paginated-response.interface.ts
    utils/response.util.ts
    utils/resource.serializer.ts
  database/
    data-source.ts
    migrations/1766100000000-CreateCoreSchema.ts
    migrations/1766100000001-AddTimestampDefaults.ts
    seeds/seed.ts
  modules/
    auth/
      auth.module.ts
      auth.controller.ts
      auth.service.ts
      dto/login.dto.ts
      dto/register.dto.ts
      entities/personal-access-token.entity.ts
      guards/auth.guard.ts
    books/
      books.module.ts
      books.controller.ts
      books.service.ts
      dto/book-payload.dto.ts
      entities/book.entity.ts
    loans/
      loans.module.ts
      loans.controller.ts
      loans.service.ts
      dto/loan-payload.dto.ts
      entities/loan.entity.ts
      guards/loan-owner.guard.ts
    users/
      users.module.ts
      entities/user.entity.ts
```

## Konfigurasi

1. Buat database `sipustaka_nest`:

```sql
CREATE DATABASE IF NOT EXISTS sipustaka_nest
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. Salin `.env.example` menjadi `.env`, lalu sesuaikan kredensial MySQL lokal. File `.env` tidak ikut di-commit.

```dotenv
PORT=8013
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=
DB_DATABASE=sipustaka_nest
DB_SYNCHRONIZE=false
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
```

3. Jalankan migration, seeder, dan server:

```bash
npm install
npm run build
npm run migration:run
npm run seed
npm run start:prod
```

Base URL lokal: `http://127.0.0.1:8013/api`

Akun seeder:

- `user1@example.com` / `password123`
- `user2@example.com` / `password123`

## Endpoint

| Method | Endpoint | Auth | Keterangan |
| --- | --- | --- | --- |
| POST | `/register` | publik | Registrasi, respons 201 |
| POST | `/login` | publik | Login, respons 200 |
| POST | `/logout` | Bearer token | Hapus token aktif |
| GET | `/me` | Bearer token | Data pengguna sesi |
| GET | `/books` | publik | Daftar buku, query `q`, `page`, 10 per halaman |
| GET | `/books/{id}` | publik | Detail buku |
| GET | `/books/{id}/cover` | publik | File sampul dari private storage |
| POST | `/books` | Bearer token | Tambah buku, multipart, 201 |
| PATCH/PUT | `/books/{id}` | Bearer token | Ubah buku; mendukung multipart |
| POST | `/books/{id}` | Bearer token | Alias update multipart dari frontend (`_method=PATCH`) |
| DELETE | `/books/{id}` | Bearer token | Hapus buku beserta cover |
| GET | `/loans` | Bearer token | Daftar peminjaman milik pengguna, 10 per halaman |
| POST | `/loans` | Bearer token | Tambah peminjaman |
| GET | `/loans/{id}` | Bearer token | Detail peminjaman milik sendiri (403 jika milik orang lain) |
| PATCH/PUT | `/loans/{id}` | Bearer token | Ubah peminjaman milik sendiri |
| DELETE | `/loans/{id}` | Bearer token | Hapus peminjaman milik sendiri |

Bentuk respons:

- Sukses dengan data: `{ "message": "...", "data": ... }`
- Hapus/logout: `{ "message": "..." }`
- Validasi: HTTP 422 `{ "message": "The given data was invalid.", "errors": { "field": ["..."] } }`
- Pagination: `{ "data": [...], "links": { first, last, prev, next }, "meta": { current_page, from, last_page, links, path, per_page, to, total } }`
- Book: `id, judul, penulis, penerbit, tahun_terbit, stok, cover, cover_url, created_at, updated_at`
- Loan: `id, book_id, user_id, tanggal_pinjam, tanggal_kembali, status, book, created_at, updated_at`
- Status loan: `Dipinjam` / `Dikembalikan`
- User: `id, name, email, email_verified_at, created_at, updated_at` (password dan remember_token tidak diekspos)

## Autentikasi dan file

- Token Bearer disimpan di tabel `personal_access_tokens` dalam bentuk hash SHA-256.
- Logout menghapus token aktif sehingga token tidak dapat dipakai lagi.
- Cover buku disimpan di `storage/private/covers` dan hanya dapat diakses lewat endpoint `/api/books/{id}/cover`.
- Cover lama dihapus saat diganti atau saat buku dihapus.
- Cover dibatasi JPG/JPEG/PNG maksimal 2 MB.

## Arah UI SiPustaka

Lihat `docs/UI_UX_DIRECTION.md`. Frontend React saat ini belum diubah pada tahap backend ini.
