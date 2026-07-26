<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LoanRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'loan_id',
        'user_id',
        'form_data',
        'status',
        'rejection_reason',
    ];

    protected function casts(): array
    {
        return [
            'form_data' => 'array',
        ];
    }

    public function loan(): BelongsTo
    {
        // Include soft-deleted loans so a request always shows its loan title,
        // even after the admin deleted the loan.
        return $this->belongsTo(Loan::class)->withTrashed();
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
