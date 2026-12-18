<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'user1@example.com'],
            ['name' => 'Pengguna Satu', 'password' => 'password123']
        );

        User::updateOrCreate(
            ['email' => 'user2@example.com'],
            ['name' => 'Pengguna Dua', 'password' => 'password123']
        );
    }
}
