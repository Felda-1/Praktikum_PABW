<?php

namespace Modules\Buku\Database\Seeders;

use Illuminate\Database\Seeder;
use Modules\Buku\Models\Buku;

class BukuDatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $books = [
            ['Laskar Pelangi', 'Andrea Hirata', 'Bentang Pustaka', 2005, 6],
            ['Bumi Manusia', 'Pramoedya Ananta Toer', 'Hasta Mitra', 1980, 4],
            ['Negeri 5 Menara', 'Ahmad Fuadi', 'Gramedia', 2009, 5],
            ['Cantik Itu Luka', 'Eka Kurniawan', 'Gramedia', 2002, 3],
            ['Perahu Kertas', 'Dee Lestari', 'Bentang Pustaka', 2009, 7],
            ['Sang Pemimpi', 'Andrea Hirata', 'Bentang Pustaka', 2006, 5],
            ['Pulang', 'Leila S. Chudori', 'Kepustakaan Populer Gramedia', 2012, 4],
            ['Hujan', 'Tere Liye', 'Gramedia', 2016, 8],
            ['Rindu', 'Tere Liye', 'Gramedia', 2014, 3],
            ['Filosofi Teras', 'Henry Manampiring', 'Kompas', 2018, 6],
            ['Atomic Habits', 'James Clear', 'Gramedia', 2018, 5],
            ['Educated', 'Tara Westover', 'Random House', 2018, 2],
            ['Sapiens', 'Yuval Noah Harari', 'Harper', 2011, 4],
            ['Algoritma dan Pemrograman', 'Rinaldi Munir', 'Informatika', 2016, 9],
            ['Basis Data Relasional', 'Abdul Kadir', 'Andi', 2015, 5],
            ['Pemrograman Web Modern', 'Budi Raharjo', 'Informatika', 2020, 7],
            ['Manajemen Keuangan UMKM', 'Dewi Sartika', 'Erlangga', 2019, 4],
            ['Akuntansi Dasar', 'Sugiri', 'Salemba', 2017, 6],
            ['Psikologi Sosial', 'David Myers', 'McGraw Hill', 2019, 3],
            ['Sejarah Indonesia Modern', 'M.C. Ricklefs', 'Serambi', 2008, 2],
            ['Matematika Diskrit', 'Rinaldi Munir', 'Informatika', 2018, 5],
            ['Jaringan Komputer', 'Andrew Tanenbaum', 'Pearson', 2013, 3],
            ['Kecerdasan Buatan', 'Stuart Russell', 'Pearson', 2020, 4],
            ['Desain Antarmuka Pengguna', 'Steve Krug', 'New Riders', 2014, 6],
        ];

        foreach ($books as [$judul, $penulis, $penerbit, $tahun, $stok]) {
            Buku::updateOrCreate(
                ['judul' => $judul],
                ['penulis' => $penulis, 'penerbit' => $penerbit, 'tahun_terbit' => $tahun, 'stok' => $stok]
            );
        }
    }
}
