<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class PetugasSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@bpbd-bandung.go.id'],
            [
                'name' => 'Admin BPBD Kab. Bandung',
                'password' => Hash::make('Admin12345'),
            ]
        );

        User::updateOrCreate(
            ['email' => 'petugas@bpbd-bandung.go.id'],
            [
                'name' => 'Petugas Lapangan BPBD',
                'password' => Hash::make('petugas123'),
            ]
        );
    }
}
