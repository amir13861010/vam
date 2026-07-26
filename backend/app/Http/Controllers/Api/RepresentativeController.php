<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class RepresentativeController implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('auth:sanctum'),
        ];
    }

    public function dashboard(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'user' => $user,
            'stats' => [
                'title' => 'پنل نماینده',
                'welcome' => 'خوش آمدید، '.$user->full_name(),
                'items' => [
                    ['label' => 'نام', 'value' => $user->full_name()],
                    ['label' => 'ایمیل', 'value' => $user->email ?? '—'],
                    ['label' => 'شماره تماس', 'value' => $user->phone ?? '—'],
                    ['label' => 'نقش', 'value' => 'نماینده'],
                    ['label' => 'تاریخ عضویت', 'value' => $user->created_at?->toIso8601String() ?? '—'],
                ],
            ],
        ]);
    }
}
