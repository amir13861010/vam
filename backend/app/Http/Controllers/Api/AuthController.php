<?php

namespace App\Http\Controllers\Api;

use App\Models\User;
use App\Services\OtpService;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class AuthController implements HasMiddleware
{
    public function __construct(private OtpService $otp) {}

    public static function middleware(): array
    {
        return [
            new Middleware('auth:sanctum', only: ['me', 'logout']),
        ];
    }

    public function registerSendCode(Request $request)
    {
        $validated = Validator::make($request->all(), [
            'first_name' => ['required', 'string', 'max:50'],
            'last_name' => ['required', 'string', 'max:50'],
            'email' => ['required', 'email', 'max:120', 'unique:users,email'],
            'phone' => ['required', 'string', 'max:20', 'unique:users,phone'],
        ])->validate();

        $code = $this->otp->generate($validated['phone']);

        return response()->json([
            'message' => 'کد تایید ارسال شد.',
            'debug_code' => $code,
        ]);
    }

    public function registerVerify(Request $request)
    {
        $validated = Validator::make($request->all(), [
            'first_name' => ['required', 'string', 'max:50'],
            'last_name' => ['required', 'string', 'max:50'],
            'email' => ['required', 'email', 'max:120', 'unique:users,email'],
            'phone' => ['required', 'string', 'max:20', 'unique:users,phone'],
            'code' => ['required', 'string', 'size:4'],
        ])->validate();

        if (! $this->otp->verify($validated['phone'], $validated['code'])) {
            return response()->json([
                'message' => 'کد تایید نامعتبر یا منقضی شده است.',
                'errors' => ['code' => ['کد تایید اشتباه است.']],
            ], 422);
        }

        $user = User::create([
            'role' => User::ROLE_REPRESENTATIVE,
            'first_name' => $validated['first_name'],
            'last_name' => $validated['last_name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'email_verified_at' => now(),
        ]);

        $token = $user->createToken('representative-web')->plainTextToken;

        return response()->json([
            'message' => 'ثبت‌نام موفق بود.',
            'user' => $user,
            'token' => $token,
        ]);
    }

    public function loginSendCode(Request $request)
    {
        $validated = Validator::make($request->all(), [
            'phone' => ['required', 'string', 'max:20'],
        ])->validate();

        $user = User::where('phone', $validated['phone'])
            ->where('role', User::ROLE_REPRESENTATIVE)
            ->first();

        if (! $user) {
            return response()->json([
                'message' => 'شماره تلفن ثبت نشده است.',
                'errors' => ['phone' => ['کاربری با این شماره یافت نشد.']],
            ], 422);
        }

        $code = $this->otp->generate($validated['phone']);

        return response()->json([
            'message' => 'کد تایید ارسال شد.',
            'debug_code' => $code,
        ]);
    }

    public function loginVerify(Request $request)
    {
        $validated = Validator::make($request->all(), [
            'phone' => ['required', 'string', 'max:20'],
            'code' => ['required', 'string', 'size:4'],
        ])->validate();

        if (! $this->otp->verify($validated['phone'], $validated['code'])) {
            return response()->json([
                'message' => 'کد تایید نامعتبر یا منقضی شده است.',
                'errors' => ['code' => ['کد تایید اشتباه است.']],
            ], 422);
        }

        $user = User::where('phone', $validated['phone'])
            ->where('role', User::ROLE_REPRESENTATIVE)
            ->first();

        if (! $user) {
            return response()->json(['message' => 'کاربر یافت نشد.'], 404);
        }

        $token = $user->createToken('representative-web')->plainTextToken;

        return response()->json([
            'message' => 'ورود موفق بود.',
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
