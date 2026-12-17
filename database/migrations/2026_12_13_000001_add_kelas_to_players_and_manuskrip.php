<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Kelas yang ditaip murid semasa mendaftar (murid yang tiada dalam senarai guru),
 * supaya halaman guru boleh memaparkan dan menapis rekod mengikut kelas.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('players', function (Blueprint $table) {
            $table->string('kelas', 30)->nullable()->after('nama');
        });
        Schema::table('manuskrip_keputusan', function (Blueprint $table) {
            $table->string('kelas', 30)->nullable()->after('nama');
        });
    }

    public function down(): void
    {
        Schema::table('manuskrip_keputusan', fn (Blueprint $t) => $t->dropColumn('kelas'));
        Schema::table('players', fn (Blueprint $t) => $t->dropColumn('kelas'));
    }
};
