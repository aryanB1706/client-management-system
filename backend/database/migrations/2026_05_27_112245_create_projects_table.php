<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->decimal('quotation_amount', 12, 2);
            $table->decimal('advance_paid', 12, 2)->default(0.00);
            $table->decimal('remaining_amount', 12, 2)->storedAs('quotation_amount - advance_paid');
            $table->string('duration');
            $table->string('status')->default('Pending'); // 'Pending', 'In Progress', 'Completed'
            $table->text('description')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};
