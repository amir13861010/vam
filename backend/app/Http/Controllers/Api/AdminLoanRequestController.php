<?php

namespace App\Http\Controllers\Api;

use App\Models\LoanRequest;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Support\Facades\Validator;

class AdminLoanRequestController implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware(['auth:sanctum', 'admin']),
        ];
    }

    public function index()
    {
        $requests = LoanRequest::with(['loan:id,title,amount,form_schema,deleted_at', 'user:id,first_name,last_name,phone,email'])
            ->latest()
            ->get();

        return response()->json(['requests' => $requests]);
    }

    public function approve(LoanRequest $loanRequest)
    {
        if ($loanRequest->status !== 'pending') {
            return response()->json(['message' => 'این درخواست قبلاً پردازش شده است.'], 422);
        }

        $loanRequest->update([
            'status' => 'approved',
            'rejection_reason' => null,
        ]);

        return response()->json([
            'message' => 'درخواست تایید شد.',
            'request' => $loanRequest->fresh()->load(['loan:id,title,amount', 'user:id,first_name,last_name,phone,email']),
        ]);
    }

    public function reject(Request $request, LoanRequest $loanRequest)
    {
        if ($loanRequest->status !== 'pending') {
            return response()->json(['message' => 'این درخواست قبلاً پردازش شده است.'], 422);
        }

        $validated = Validator::make($request->all(), [
            'rejection_reason' => ['required', 'string', 'max:500'],
        ])->validate();

        $loanRequest->update([
            'status' => 'rejected',
            'rejection_reason' => $validated['rejection_reason'],
        ]);

        return response()->json([
            'message' => 'درخواست رد شد.',
            'request' => $loanRequest->fresh()->load(['loan:id,title,amount', 'user:id,first_name,last_name,phone,email']),
        ]);
    }
}
