<?php

namespace App\Http\Controllers\Api;

use App\Models\Loan;
use App\Models\LoanRequest;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Support\Facades\Validator;

class RepresentativeLoanController implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('auth:sanctum'),
        ];
    }

    // List active loans available to request
    public function index()
    {
        $loans = Loan::where('status', 'active')->latest()->get();

        return response()->json(['loans' => $loans]);
    }

    // Show a single loan with its dynamic form schema
    public function show(Loan $loan)
    {
        if (! $loan->isActive()) {
            return response()->json(['message' => 'این وام غیرفعال است.'], 404);
        }

        return response()->json(['loan' => $loan]);
    }

    // Submit a request for a loan with the dynamic form data
    public function storeRequest(Request $request, Loan $loan)
    {
        if (! $loan->isActive()) {
            return response()->json(['message' => 'این وام غیرفعال است.'], 422);
        }

        // Prevent duplicate pending requests: one active (pending) request per user per loan.
        $existing = LoanRequest::where('loan_id', $loan->id)
            ->where('user_id', $request->user()->id)
            ->where('status', 'pending')
            ->exists();
        if ($existing) {
            return response()->json([
                'message' => 'شما برای این وام یک درخواست در انتظار دارید.',
                'errors' => ['loan' => ['برای این وام قبلاً درخواست ثبت کرده‌اید.']],
            ], 422);
        }

        $schema = $loan->form_schema ?? [];

        // Build dynamic validation rules from the schema
        $rules = [];
        $allowedKeys = [];
        foreach ($schema as $field) {
            $key = $field['key'];
            $allowedKeys[$key] = true;
            $rule = [];
            if (! empty($field['required'])) {
                $rule[] = 'required';
            } else {
                $rule[] = 'nullable';
            }
            if (($field['type'] ?? 'text') === 'number') {
                $rule[] = 'numeric';
            } elseif (in_array($field['type'] ?? 'text', ['tel', 'file'], true)) {
                $rule[] = 'string';
            }
            $rules["form_data.{$key}"] = $rule;
        }

        $validated = Validator::make($request->all(), $rules)->validate();

        // Keep only schema-defined keys (drop any extra injected fields).
        $cleanFormData = [];
        $submitted = $validated['form_data'] ?? [];
        foreach ($allowedKeys as $key => $_) {
            if (array_key_exists($key, $submitted)) {
                $cleanFormData[$key] = $submitted[$key];
            }
        }

        $loanRequest = LoanRequest::create([
            'loan_id' => $loan->id,
            'user_id' => $request->user()->id,
            'form_data' => $cleanFormData,
            'status' => 'pending',
        ]);

        return response()->json([
            'message' => 'درخواست شما ثبت شد و در انتظار تایید مدیر است.',
            'request' => $loanRequest,
        ], 201);
    }

    // List the representative's own requests
    public function myRequests(Request $request)
    {
        $requests = LoanRequest::with('loan:id,title,amount,form_schema,deleted_at')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json(['requests' => $requests]);
    }
}
