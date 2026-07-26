<?php

use App\Http\Controllers\Api\AdminAuthController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AdminLoanController;
use App\Http\Controllers\Api\AdminLoanRequestController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\RepresentativeController;
use App\Http\Controllers\Api\RepresentativeLoanController;
use App\Http\Controllers\Api\RepresentativeUploadController;
use Illuminate\Support\Facades\Route;

// Representative auth (OTP, 2-step) — throttled to prevent abuse / brute-force.
Route::prefix('auth')->group(function () {
    Route::post('register/send-code', [AuthController::class, 'registerSendCode'])->middleware('throttle:3,1');
    Route::post('register/verify', [AuthController::class, 'registerVerify'])->middleware('throttle:10,1');
    Route::post('login/send-code', [AuthController::class, 'loginSendCode'])->middleware('throttle:3,1');
    Route::post('login/verify', [AuthController::class, 'loginVerify'])->middleware('throttle:10,1');
    Route::post('logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
    Route::get('me', [AuthController::class, 'me'])->middleware('auth:sanctum');
});

// Admin auth (email + password) — throttled against brute-force.
Route::prefix('admin/auth')->group(function () {
    Route::post('login', [AdminAuthController::class, 'login'])->middleware('throttle:5,1');
    Route::post('logout', [AdminAuthController::class, 'logout'])->middleware('auth:sanctum');
    Route::get('me', [AdminAuthController::class, 'me'])->middleware('auth:sanctum');
});

// Representative panel
Route::prefix('representative')->middleware('auth:sanctum')->group(function () {
    Route::get('dashboard', [RepresentativeController::class, 'dashboard']);

    // File upload for dynamic form fields
    Route::post('upload', [RepresentativeUploadController::class, 'store']);

    // Loans available to request
    Route::get('loans', [RepresentativeLoanController::class, 'index']);
    Route::get('loans/{loan}', [RepresentativeLoanController::class, 'show']);
    Route::post('loans/{loan}/request', [RepresentativeLoanController::class, 'storeRequest']);
    Route::get('my-requests', [RepresentativeLoanController::class, 'myRequests']);
});

// Admin panel
Route::prefix('admin')->middleware(['auth:sanctum', 'admin'])->group(function () {
    Route::get('dashboard', [AdminController::class, 'dashboard']);

    // Loans CRUD
    Route::get('loans', [AdminLoanController::class, 'index']);
    Route::get('loans/{loan}', [AdminLoanController::class, 'show']);
    Route::post('loans', [AdminLoanController::class, 'store']);
    Route::put('loans/{loan}', [AdminLoanController::class, 'update']);
    Route::delete('loans/{loan}', [AdminLoanController::class, 'destroy']);

    // Loan requests management
    Route::get('requests', [AdminLoanRequestController::class, 'index']);
    Route::post('requests/{loanRequest}/approve', [AdminLoanRequestController::class, 'approve']);
    Route::post('requests/{loanRequest}/reject', [AdminLoanRequestController::class, 'reject']);
});

// Health check
Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'service' => 'Vam API',
        'framework' => 'Laravel',
        'timestamp' => now()->toIso8601String(),
    ]);
});
