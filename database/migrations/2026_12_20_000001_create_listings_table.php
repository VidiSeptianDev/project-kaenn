<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('listings', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('slug')->unique();
            $table->string('title');
            $table->string('subtitle')->nullable();
            $table->string('category');
            $table->string('item_id')->nullable();
            $table->text('description')->nullable();
            $table->unsignedInteger('price_cents');
            $table->unsignedInteger('original_price_cents')->nullable();
            $table->json('tech_stack')->nullable();
            $table->string('status')->default('available'); // available | sold
            $table->boolean('featured')->default(false);
            $table->string('preview_url')->nullable();
            $table->unsignedInteger('preview_width')->default(1440);
            $table->unsignedInteger('preview_height')->default(900);
            $table->timestamp('delisted_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('listings');
    }
};
