<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/** Keputusan game kedua (Arena Susun Ayat dan Misi Pulihkan Manuskrip). */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('manuskrip_keputusan', function (Blueprint $table) {
            $table->id();
            $table->string('kid', 40)->unique(); // id rekod dari pelayar: hantar semula tidak menduplikasi
            $table->string('peranti', 40)->index(); // id rawak peranti murid (tiada akaun)
            $table->string('nama', 60);
            $table->string('watak', 20)->nullable();
            $table->string('permainan', 10); // arena | pulih
            $table->unsignedTinyInteger('tahap');
            $table->unsignedSmallInteger('skor_pertama');
            $table->unsignedSmallInteger('skor_akhir');
            $table->unsignedSmallInteger('maks');
            $table->json('komponen')->nullable(); // KE..A2: [diperoleh, maksimum] percubaan pertama
            $table->unsignedInteger('masa_saat')->default(0);
            $table->unsignedSmallInteger('percubaan')->default(0);
            $table->unsignedSmallInteger('bantuan')->default(0);
            $table->boolean('tamat_masa')->default(false);
            $table->string('status', 20); // selesai | menunggu | disahkan
            $table->json('jawapan')->nullable();
            $table->text('ulasan_guru')->nullable();
            $table->timestamp('disahkan_pada')->nullable();
            $table->timestamps();
        });

        // jadual baharu dalam schema public Supabase: tutup Data API seperti jadual lain
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE public.manuskrip_keputusan ENABLE ROW LEVEL SECURITY');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('manuskrip_keputusan');
    }
};
