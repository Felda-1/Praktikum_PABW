import 'dotenv/config';
import bcrypt from 'bcryptjs';
import dataSource from '../data-source.js';
import { Book } from '../../modules/books/entities/book.entity.js';
import { User } from '../../modules/users/entities/user.entity.js';

const users = [
  { name: 'Pengguna Satu', email: 'user1@example.com' },
  { name: 'Pengguna Dua', email: 'user2@example.com' },
];

const books = [
  {
    judul: 'Pemrograman Berorientasi Objek',
    penulis: 'R. A. Putra',
    penerbit: 'Informatika Press',
    tahun_terbit: 2022,
    stok: 5,
  },
  {
    judul: 'Basis Data Modern',
    penulis: 'S. Lestari',
    penerbit: 'Pustaka Teknologi',
    tahun_terbit: 2021,
    stok: 3,
  },
  {
    judul: 'Rekayasa Perangkat Lunak',
    penulis: 'D. Nugraha',
    penerbit: 'Cendekia Media',
    tahun_terbit: 2023,
    stok: 4,
  },
];

async function seed(): Promise<void> {
  await dataSource.initialize();
  try {
    const userRepository = dataSource.getRepository(User);
    const bookRepository = dataSource.getRepository(Book);
    const passwordHash = await bcrypt.hash('password123', 12);

    for (const item of users) {
      const existing = await userRepository.findOne({ where: { email: item.email } });
      const user = existing ?? userRepository.create({ email: item.email });
      user.name = item.name;
      user.email = item.email;
      user.password = passwordHash;
      await userRepository.save(user);
    }

    for (const item of books) {
      const existing = await bookRepository.findOne({ where: { judul: item.judul } });
      const book = existing ?? bookRepository.create({ judul: item.judul });
      book.judul = item.judul;
      book.penulis = item.penulis;
      book.penerbit = item.penerbit;
      book.tahun_terbit = item.tahun_terbit;
      book.stok = item.stok;
      await bookRepository.save(book);
    }

    console.log(`Seeder selesai: ${users.length} user, ${books.length} buku.`);
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
  }
}

void seed();
