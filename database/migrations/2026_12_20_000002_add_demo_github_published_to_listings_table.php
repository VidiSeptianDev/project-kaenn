<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('listings', function (Blueprint $table) {
            $table->string('demo_url')->nullable()->after('preview_height');
            $table->string('github_url')->nullable()->after('demo_url');
            $table->boolean('published')->default(true)->after('featured');
        });
    }

    public function down(): void
    {
        Schema::table('listings', function (Blueprint $table) {
            $table->dropColumn(['demo_url', 'github_url', 'published']);
        });
    }
};
