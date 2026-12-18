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

        User::updateOrCreate(
            ['email' => 'demo@finbisku.id'],
            ['name' => 'Demo FINBISKU', 'password' => 'password123', 'role' => 'admin']
        );

        User::updateOrCreate(
            ['email' => 'user@finbisku.id'],
            ['name' => 'Pengguna FINBISKU', 'password' => 'user123', 'role' => 'user']
        );

        for ($i = 0; $i < 6; $i++) {
            $email = $faker->unique()->safeEmail();
            if (User::where('email', $email)->exists()) {
                continue;
            }
            User::create([
                'name' => $faker->name(),
                'email' => $email,
                'password' => 'password123',
                'role' => 'user',
            ]);
        }
    }
}
