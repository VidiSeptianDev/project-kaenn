<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('listings', function (Blueprint $table) {
            $table->json('preview_urls')->nullable()->after('preview_url');
        });

        DB::table('listings')->whereNotNull('preview_url')->update([
            'preview_urls' => DB::raw("json_array(preview_url)"),
        ]);
    }

    public function down(): void
    {
        Schema::table('listings', function (Blueprint $table) {
            $table->dropColumn('preview_urls');
        });
    }
};
