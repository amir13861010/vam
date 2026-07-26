<?php

namespace App\Http\Controllers\Api;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class AdminController implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('auth:sanctum'),
            new Middleware('admin'),
        ];
    }

    public function dashboard(Request $request)
    {
        $representatives = User::where('role', User::ROLE_REPRESENTATIVE)
            ->orderByDesc('id')
            ->paginate(15);

        return response()->json([
            'user' => $request->user(),
            'stats' => [
                'total_representatives' => User::where('role', User::ROLE_REPRESENTATIVE)->count(),
                'total_admins' => User::where('role', User::ROLE_ADMIN)->count(),
            ],
            'representatives' => $representatives,
        ]);
    }
}
