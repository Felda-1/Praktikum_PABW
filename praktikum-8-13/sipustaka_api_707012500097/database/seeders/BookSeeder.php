<?php

namespace Database\Seeders;

use App\Models\Book;
use Illuminate\Database\Seeder;

class BookSeeder extends Seeder
{
    public function run(): void
    {
        $books = [
            ['judul' => 'Pemrograman Berorientasi Objek', 'penulis' => 'R. A. Putra', 'penerbit' => 'Informatika Press', 'tahun_terbit' => 2022, 'stok' => 5],
            ['judul' => 'Basis Data Modern', 'penulis' => 'S. Lestari', 'penerbit' => 'Pustaka Teknologi', 'tahun_terbit' => 2021, 'stok' => 3],
            ['judul' => 'Rekayasa Perangkat Lunak', 'penulis' => 'D. Nugraha', 'penerbit' => 'Cendekia Media', 'tahun_terbit' => 2023, 'stok' => 4],
        ];

        foreach ($books as $book) {
            Book::updateOrCreate(['judul' => $book['judul']], $book);
        }
    }
}
