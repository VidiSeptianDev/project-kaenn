<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        User::updateOrCreate(
            ['email' => env('ADMIN_EMAIL', 'admin@projectkaenn.com')],
            [
                'name' => 'Kaenn Admin',
                'password' => Hash::make(env('ADMIN_PASSWORD', 'kaenn-admin-2026')),
            ]
        );

        $this->call(ListingSeeder::class);
    }
}
