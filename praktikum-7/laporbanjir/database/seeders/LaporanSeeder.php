<?php

namespace Database\Seeders;

use App\Models\Laporan;
use App\Support\KecamatanBandung;
use Faker\Factory as FakerFactory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class LaporanSeeder extends Seeder
{
    public function run(): void
    {
        $faker = FakerFactory::create('id_ID');
        $kecamatan = KecamatanBandung::all();
        $statuses = ['Menunggu', 'Diproses', 'Selesai'];

        for ($i = 1; $i <= 4; $i++) {
            Storage::disk('public')->put("laporan/sample-{$i}.jpg", $this->sampleImage($i));
        }

        Laporan::truncate();

        for ($i = 0; $i < 12; $i++) {
            $tinggi = [25, 45, 80, 120, 65, 35, 95, 55, 140, 70, 30, 110][$i];

            Laporan::create([
                'nama_pelapor' => $faker->name(),
                'no_hp' => '08' . $faker->numerify('##########'),
                'lokasi' => 'Kp. ' . $faker->streetName() . ', RT ' . $faker->numberBetween(1, 8) . ' RW ' . $faker->numberBetween(1, 12),
                'kecamatan' => $kecamatan[$i % count($kecamatan)],
                'tinggi_air' => $tinggi,
                'keterangan' => 'Air mulai merendam permukiman warga dan akses jalan utama terganggu.',
                'foto' => 'laporan/sample-' . (($i % 4) + 1) . '.jpg',
                'status' => $statuses[$i % 3],
            ]);
        }
    }

    private function sampleImage(int $variant): string
    {
        $width = 800;
        $height = 500;
        $image = imagecreatetruecolor($width, $height);

        $palette = [
            1 => [[30, 64, 175], [96, 165, 250]],
            2 => [[15, 118, 110], [94, 234, 212]],
            3 => [[146, 64, 14], [251, 191, 36]],
            4 => [[55, 48, 163], [165, 180, 252]],
        ];
        [$top, $bottom] = $palette[$variant];

        for ($y = 0; $y < $height; $y++) {
            $ratio = $y / $height;
            $r = (int) ($top[0] + ($bottom[0] - $top[0]) * $ratio);
            $g = (int) ($top[1] + ($bottom[1] - $top[1]) * $ratio);
            $b = (int) ($top[2] + ($bottom[2] - $top[2]) * $ratio);
            imageline($image, 0, $y, $width, $y, imagecolorallocate($image, $r, $g, $b));
        }

        $white = imagecolorallocate($image, 255, 255, 255);
        $dark = imagecolorallocate($image, 15, 23, 42);
        imagefilledrectangle($image, 40, 360, 760, 460, $white);
        imagestring($image, 5, 70, 390, 'Dokumentasi Banjir - BPBD Kabupaten Bandung', $dark);
        imagestring($image, 5, 70, 420, 'Contoh foto laporan Praktikum 7 (sample ' . $variant . ')', $dark);

        ob_start();
        imagejpeg($image, null, 85);
        $data = ob_get_clean();
        imagedestroy($image);

        return $data;
    }
}
