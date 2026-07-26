<?php

namespace App\Http\Controllers\Api;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Support\Facades\Validator;

class AdminAuthController implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('auth:sanctum', only: ['me', 'logout']),
        ];
    }

    public function login(Request $request)
    {
        $validated = Validator::make($request->all(), [
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ])->validate();

        $user = User::where('email', $validated['email'])
            ->where('role', User::ROLE_ADMIN)
            ->first();

        if (! $user || ! password_verify($validated['password'], $user->password)) {
            return response()->json([
                'message' => 'اطلاعات ورود نامعتبر است.',
                'errors' => ['email' => ['ایمیل یا رمز عبور اشتباه است.']],
            ], 422);
        }

        $token = $user->createToken('admin-web')->plainTextToken;

        return response()->json([
            'message' => 'ورود مدیر موفق بود.',
            'user' => $user,
            'token' => $token,
        ]);
    }

    public function me(Request $request)
    {
        return response()->json(['user' => $request->user()]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'خروج موفق بود.']);
    }
}
