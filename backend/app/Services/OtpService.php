<?php

namespace App\Services;

use App\Models\VerificationCode;
use Illuminate\Support\Str;

class OtpService
{
    public const EXPIRY_MINUTES = 5;
    public const MAX_ATTEMPTS = 5;

    public function generate(string $phone): string
    {
        $code = str_pad((string) random_int(0, 9999), 4, '0', STR_PAD_LEFT);

        // Invalidate any previously issued codes for this phone.
        VerificationCode::where('phone', $phone)->update(['used' => true]);

        VerificationCode::create([
            'phone' => $phone,
            'code' => $code,
            'expires_at' => now()->addMinutes(self::EXPIRY_MINUTES),
            'used' => false,
            'attempts' => 0,
        ]);

        return $code;
    }

    public function verify(string $phone, string $code): bool
    {
        $record = VerificationCode::where('phone', $phone)
            ->where('used', false)
            ->latest()
            ->first();

        if (! $record || $record->isExpired()) {
            return false;
        }

        if ($record->attempts >= self::MAX_ATTEMPTS) {
            $record->update(['used' => true]);

            return false;
        }

        // Count this attempt regardless of correctness.
        $record->increment('attempts');

        if (! hash_equals((string) $record->code, (string) $code)) {
            return false;
        }

        $record->update(['used' => true]);

        return true;
    }
}
