<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Support\Facades\Validator;

class RepresentativeUploadController implements HasMiddleware
{
    private const MAX_KB = 4096;

    /** Default allowed mime types (used when admin configured nothing). */
    private const DEFAULT_ALLOWED = [
        'image/jpeg', 'image/png', 'image/webp', 'image/gif',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ];

    /** Map of admin-selectable category keys to allowed mime types. */
    private const CATEGORY_MIMES = [
        'image' => ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
        'pdf' => ['application/pdf'],
        'word' => [
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ],
        'excel' => [
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ],
    ];

    /** Map of admin-selectable category keys to Persian labels for error messages. */
    private const CATEGORY_LABELS = [
        'image' => 'تصویر',
        'pdf' => 'PDF',
        'word' => 'Word',
        'excel' => 'Excel',
    ];

    public static function middleware(): array
    {
        return [
            new Middleware('auth:sanctum'),
        ];
    }

    public function store(Request $request)
    {
        $validated = Validator::make($request->all(), [
            'file' => ['required', 'file', 'max:' . self::MAX_KB],
            'accept' => ['nullable', 'array'],
            'accept.*' => ['string', 'in:image,pdf,word,excel'],
        ])->validate();

        $file = $validated['file'];

        // Build the allowed mime list from the admin-configured categories.
        // If none provided (or empty), fall back to the full default set.
        $accept = $validated['accept'] ?? [];
        if (! empty($accept)) {
            $allowed = [];
            $labels = [];
            foreach ($accept as $cat) {
                foreach (self::CATEGORY_MIMES[$cat] ?? [] as $m) {
                    $allowed[$m] = true;
                }
                $labels[] = self::CATEGORY_LABELS[$cat] ?? $cat;
            }
            $allowed = array_keys($allowed);
            $hint = 'فقط ' . implode('، ', $labels) . ' مجاز است.';
        } else {
            $allowed = self::DEFAULT_ALLOWED;
            $hint = 'فقط تصویر، PDF یا اسناد Word/Excel مجاز است.';
        }

        if (! in_array($file->getMimeType(), $allowed, true)) {
            return response()->json([
                'message' => 'نوع فایل مجاز نیست.',
                'errors' => ['file' => [$hint]],
            ], 422);
        }

        $dir = 'uploads/' . now()->format('Y/m');
        $path = $file->store($dir, 'public');

        // Return a root-relative URL so the Next.js proxy can route it to the backend.
        return response()->json([
            'url' => '/storage/' . $path,
            'path' => $path,
            'name' => $file->getClientOriginalName(),
            'size' => $file->getSize(),
        ], 201);
    }
}
