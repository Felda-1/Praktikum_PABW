<?php

namespace Database\Seeders;

use App\Models\User;
use Faker\Factory as FakerFactory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class PetugasSeeder extends Seeder
{
    public function run(): void
    {
        $faker = FakerFactory::create('id_ID');

        // 1 akun admin BPBD (email & password tetap)
        User::updateOrCreate(
            ['email' => 'admin@bpbd-bandung.go.id'],
            [
                'name'     => 'Admin BPBD Kab. Bandung',
                'password' => Hash::make('Admin12345'),
            ]
        );

        // 5 akun petugas dummy (nama Indonesia dari Faker id_ID)
        for ($i = 1; $i <= 5; $i++) {
            User::create([
                'name'     => $faker->name(),
                'email'    => "petugas{$i}@bpbd-bandung.go.id",
                'password' => Hash::make('petugas123'),
            ]);
        }
    }
}