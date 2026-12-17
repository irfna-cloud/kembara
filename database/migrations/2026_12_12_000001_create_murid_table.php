<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Senarai murid yang dimasukkan guru. Murid memilih nama sendiri dari senarai, jadi rekod daripada
 * peranti berlainan dan ejaan nama berlainan dicantum bagi murid yang sama.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('murid', function (Blueprint $table) {
            $table->id();
            $table->string('nama', 60);
            $table->string('kelas', 30)->nullable()->index();
            $table->timestamps();
            $table->unique(['kelas', 'nama']);
        });

        Schema::table('players', function (Blueprint $table) {
            $table->foreignId('murid_id')->nullable()->after('id')->constrained('murid')->nullOnDelete();
        });
        Schema::table('manuskrip_keputusan', function (Blueprint $table) {
            $table->foreignId('murid_id')->nullable()->after('id')->constrained('murid')->nullOnDelete();
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE public.murid ENABLE ROW LEVEL SECURITY');
        }
    }

    public function down(): void
    {
        Schema::table('manuskrip_keputusan', fn (Blueprint $t) => $t->dropConstrainedForeignId('murid_id'));
        Schema::table('players', fn (Blueprint $t) => $t->dropConstrainedForeignId('murid_id'));
        Schema::dropIfExists('murid');
    }
};
