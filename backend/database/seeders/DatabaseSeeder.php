<?php

namespace Database\Seeders;

use App\Models\Loan;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        // 1) Admin (email/password login)
        User::updateOrCreate(
            ['email' => 'admin@vam.test'],
            [
                'role' => User::ROLE_ADMIN,
                'first_name' => 'مدیر',
                'last_name' => 'سامانه',
                'phone' => null,
                'password' => Hash::make('admin12345'),
                'email_verified_at' => now(),
            ]
        );

        // 2) One representative (OTP login, test mode shows the code)
        User::updateOrCreate(
            ['phone' => '09120000001'],
            [
                'role' => User::ROLE_REPRESENTATIVE,
                'first_name' => 'علی',
                'last_name' => 'رضایی',
                'email' => 'ali@test.com',
                'phone' => '09120000001',
                'email_verified_at' => now(),
            ]
        );

        // 3) Two sample loans
        Loan::updateOrCreate(
            ['title' => 'وام اشتغال‌زایی'],
            [
                'description' => 'طرح وام برای راه‌اندازی کسب‌وکارهای کوچک و کارگاه‌های خانگی.',
                'amount' => 50000000,
                'conditions' => 'ارائه طرح توجیهی و کپی کارت ملی الزامی است.',
                'repayment_period' => '۳۶ ماه',
                'status' => 'active',
                'form_schema' => [
                    [
                        'key' => 'f_national_id',
                        'label' => 'کد ملی',
                        'type' => 'text',
                        'required' => true,
                    ],
                    [
                        'key' => 'f_national_card_image',
                        'label' => 'تصویر کارت ملی',
                        'type' => 'file',
                        'required' => true,
                        'accept' => ['image'],
                    ],
                    [
                        'key' => 'f_business_plan',
                        'label' => 'خلاصه طرح کسب‌وکار',
                        'type' => 'textarea',
                        'required' => true,
                    ],
                ],
            ]
        );

        Loan::updateOrCreate(
            ['title' => 'وام مسکن'],
            [
                'description' => 'وام خرید، ساخت یا بازسازی مسکن.',
                'amount' => 300000000,
                'conditions' => 'ارائه سند ملک و فیش حقوقی الزامی است.',
                'repayment_period' => '۶۰ ماه',
                'status' => 'active',
                'form_schema' => [
                    [
                        'key' => 'f_national_id',
                        'label' => 'کد ملی',
                        'type' => 'text',
                        'required' => true,
                    ],
                    [
                        'key' => 'f_income',
                        'label' => 'ماهانه درآمد (تومان)',
                        'type' => 'number',
                        'required' => true,
                    ],
                    [
                        'key' => 'f_deed_pdf',
                        'label' => 'سند ملک (PDF)',
                        'type' => 'file',
                        'required' => true,
                        'accept' => ['pdf'],
                    ],
                ],
            ]
        );
    }
}
