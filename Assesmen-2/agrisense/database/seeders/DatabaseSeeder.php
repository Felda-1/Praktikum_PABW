<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@agrisense.test'],
            [
                'name' => 'Admin AgriSense',
                'role' => 'admin',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
            ],
        );

        User::updateOrCreate(
            ['email' => 'petani@agrisense.test'],
            [
                'name' => 'Petani Bandung',
                'role' => 'petani',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
            ],
        );
    }
}
