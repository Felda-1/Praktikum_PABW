<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@sipustaka.test'],
            [
                'name' => 'Admin SiPustaka',
                'password' => Hash::make('AdminPustaka2026!'),
                'role' => 'admin',
                'email_verified_at' => now(),
            ]
        );

        User::updateOrCreate(
            ['email' => 'user@sipustaka.test'],
            [
                'name' => 'Anggota SiPustaka',
                'password' => Hash::make('UserPustaka2026!'),
                'role' => 'user',
                'email_verified_at' => now(),
            ]
        );
    }
}
