<?php

namespace Database\Seeders;

use App\Models\User;
use Faker\Factory as FakerFactory;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $faker = FakerFactory::create('id_ID');

        // Akun tetap untuk demo/login saat presentasi.
        User::updateOrCreate(
            ['email' => 'demo@finbisku.id'],
            ['name' => 'Demo FINBISKU', 'password' => 'password123']
        );

        // 6 akun dummy dari Faker (total 7 akun).
        for ($i = 0; $i < 6; $i++) {
            User::create([
                'name' => $faker->name(),
                'email' => $faker->unique()->safeEmail(),
                'password' => 'password123', // di-hash otomatis oleh cast 'hashed'
            ]);
        }
    }
}