<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('loans', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description')->nullable();
            $table->decimal('amount', 15, 0)->default(0);
            $table->text('conditions')->nullable();
            $table->string('repayment_period')->nullable();
            $table->string('status')->default('active'); // active | inactive
            $table->json('form_schema')->nullable(); // dynamic request fields
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('loans');
    }
};
