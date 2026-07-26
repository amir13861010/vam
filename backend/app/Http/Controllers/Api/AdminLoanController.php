<?php

namespace App\Http\Controllers\Api;

use App\Models\Loan;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Support\Facades\Validator;

class AdminLoanController implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware(['auth:sanctum', 'admin']),
        ];
    }

    public function index()
    {
        return response()->json([
            'loans' => Loan::latest()->get(),
        ]);
    }

    public function show(Loan $loan)
    {
        return response()->json(['loan' => $loan]);
    }

    public function store(Request $request)
    {
        $validated = Validator::make($request->all(), $this->rules())->validate();
        $validated['form_schema'] = $this->normalizeSchema($validated['form_schema'] ?? []);

        $loan = Loan::create($validated);

        return response()->json([
            'message' => 'وام با موفقیت ایجاد شد.',
            'loan' => $loan,
        ], 201);
    }

    public function update(Request $request, Loan $loan)
    {
        $validated = Validator::make($request->all(), $this->rules())->validate();
        $validated['form_schema'] = $this->normalizeSchema($validated['form_schema'] ?? []);

        $loan->update($validated);

        return response()->json([
            'message' => 'وام به‌روزرسانی شد.',
            'loan' => $loan,
        ]);
    }

    public function destroy(Loan $loan)
    {
        $loan->delete();

        return response()->json(['message' => 'وام حذف شد.']);
    }

    private function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string'],
            'amount' => ['required', 'integer', 'min:1'],
            'conditions' => ['required', 'string'],
            'repayment_period' => ['required', 'string', 'max:120'],
            'status' => ['required', 'in:active,inactive'],
            'form_schema' => ['nullable', 'array'],
            'form_schema.*.label' => ['required_with:form_schema', 'string'],
            'form_schema.*.type' => ['required_with:form_schema', 'in:text,number,tel,textarea,select,file'],
            'form_schema.*.required' => ['nullable', 'boolean'],
            'form_schema.*.options' => ['nullable', 'array'],
            'form_schema.*.accept' => ['nullable', 'array'],
            'form_schema.*.accept.*' => ['string', 'in:image,pdf,word,excel'],
        ];
    }

    /**
     * The admin never deals with field keys — the backend owns them.
     * Keys are generated deterministically from the label hash so the same
     * label maps to the same key across edits (keeping old request data
     * consistent). Uniqueness is enforced with a numeric suffix when needed.
     */
    private function normalizeSchema(array $schema): array
    {
        $used = [];
        $clean = [];
        foreach ($schema as $field) {
            if (empty($field['label'])) {
                continue;
            }
            $base = 'f_' . substr(hash('sha256', $field['label']), 0, 10);
            $key = $base;
            $i = 1;
            while (in_array($key, $used, true)) {
                $key = $base . '_' . $i++;
            }
            $used[] = $key;

            $field['key'] = $key;
            $clean[] = $field;
        }

        return $clean;
    }
}
