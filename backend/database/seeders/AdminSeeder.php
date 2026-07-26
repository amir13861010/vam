<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@vam.test'],
            [
                'role' => User::ROLE_ADMIN,
                'first_name' => 'مدیر',
                'last_name' => 'سامانه',
                'email' => 'admin@vam.test',
                'phone' => null,
                'password' => Hash::make('admin12345'),
                'email_verified_at' => now(),
            ]
        );
    }
}
