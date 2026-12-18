<?php

namespace Modules\Buku\Database\Seeders;

use Illuminate\Database\Seeder;
use Modules\Buku\Models\Buku;

class BukuSeeder extends Seeder
{
    public function run(): void
    {
        $books = [
            ['Laskar Pelangi', 'Andrea Hirata', 'Bentang Pustaka', 2005, 12],
            ['Bumi Manusia', 'Pramoedya Ananta Toer', 'Hasta Mitra', 1980, 8],
            ['Filosofi Teras', 'Henry Manampiring', 'Kompas', 2018, 10],
            ['Atomic Habits', 'James Clear', 'Gramedia', 2018, 9],
            ['Sapiens', 'Yuval Noah Harari', 'Kepustakaan Populer Gramedia', 2011, 7],
            ['Pulang', 'Tere Liye', 'Republika', 2015, 11],
            ['Negeri 5 Menara', 'Ahmad Fuadi', 'Gramedia', 2009, 6],
            ['Cantik Itu Luka', 'Eka Kurniawan', 'Gramedia', 2002, 5],
            ['Hujan', 'Tere Liye', 'Gramedia', 2016, 13],
            ['Perahu Kertas', 'Dee Lestari', 'Bentang Pustaka', 2009, 4],
            ['Algoritma dan Pemrograman', 'Rinaldi Munir', 'Informatika', 2016, 15],
            ['Basis Data Modern', 'Abraham Silberschatz', 'Erlangga', 2020, 6],
        ];

        foreach ($books as [$judul, $penulis, $penerbit, $tahun, $stok]) {
            Buku::updateOrCreate(
                ['judul' => $judul],
                ['penulis' => $penulis, 'penerbit' => $penerbit, 'tahun_terbit' => $tahun, 'stok' => $stok]
            );
        }
    }
}
