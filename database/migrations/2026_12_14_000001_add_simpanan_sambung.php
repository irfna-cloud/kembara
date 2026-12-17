<?php

use App\Support\KunciPemain;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Sambung permainan dengan nama + kelas:
 * - players.kunci: cari kemajuan Game 1 (kemajuan penuh sudah disimpan dalam players.kemajuan)
 * - manuskrip_simpanan: kemajuan penuh Game 2 (tahap dibuka, rekod, sesi yang belum tamat)
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('players', function (Blueprint $t) {
            $t->string('kunci', 120)->nullable()->after('kelas')->index();
        });
        foreach (DB::table('players')->select('id', 'nama', 'kelas')->get() as $p) {
            DB::table('players')->where('id', $p->id)->update(['kunci' => KunciPemain::buat($p->nama, $p->kelas)]);
        }

        Schema::create('manuskrip_simpanan', function (Blueprint $t) {
            $t->id();
            $t->string('kunci', 120)->unique();
            $t->string('nama', 60);
            $t->string('kelas', 30);
            $t->foreignId('murid_id')->nullable()->constrained('murid')->nullOnDelete();
            $t->json('data');
            $t->timestamp('dikemaskini')->nullable(); // masa simpanan dalam peranti: simpanan lama tidak menimpa yang baharu
            $t->timestamps();
        });
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE public."manuskrip_simpanan" ENABLE ROW LEVEL SECURITY');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('manuskrip_simpanan');
        Schema::table('players', function (Blueprint $t) {
            $t->dropIndex(['kunci']);
            $t->dropColumn('kunci');
        });
    }
};
