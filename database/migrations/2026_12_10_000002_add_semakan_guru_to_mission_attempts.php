<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('mission_attempts', function (Blueprint $table) {
            $table->text('ulasan_guru')->nullable();
            $table->timestamp('disemak_pada')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('mission_attempts', function (Blueprint $table) {
            $table->dropColumn(['ulasan_guru', 'disemak_pada']);
        });
    }
};
