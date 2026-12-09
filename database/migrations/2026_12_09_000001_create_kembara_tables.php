<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Bank soalan: tema karangan
        Schema::create('themes', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('nama');
            $table->string('tajuk');
            $table->json('kata_tema');
            $table->json('kata_kunci');
            $table->json('pengganggu');
            $table->timestamps();
        });

        // Bank soalan: satu baris bagi setiap misi (K E M B A R A) dalam setiap tema
        Schema::create('theme_missions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('theme_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('urutan'); // indeks langkah KEMBARA (0..5)
            $table->json('frasa');
            $table->text('contoh');
            $table->timestamps();
            $table->unique(['theme_id', 'urutan']);
        });

        // Pemain dan kemajuan
        Schema::create('players', function (Blueprint $table) {
            $table->id();
            $table->uuid('token')->unique();
            $table->string('nama', 60);
            $table->string('watak', 20); // adi | iskandar | aisyah | melati
            $table->string('tema');
            $table->unsignedInteger('syiling')->default(0);
            $table->json('kemajuan')->nullable();
            $table->text('manuskrip')->nullable();
            $table->unsignedTinyInteger('markah_akhir')->nullable();
            $table->boolean('sijil')->default(false);
            $table->timestamps();
        });

        // Setiap percubaan menulis ayat (untuk laporan dan semakan guru)
        Schema::create('mission_attempts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('player_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('urutan');
            $table->text('ayat');
            $table->unsignedTinyInteger('markah')->nullable(); // null = tidak pasti
            $table->string('status', 20); // betul | hampir | salah | tidak_pasti
            $table->json('pecahan')->nullable();
            $table->boolean('perlu_semakan_guru')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mission_attempts');
        Schema::dropIfExists('players');
        Schema::dropIfExists('theme_missions');
        Schema::dropIfExists('themes');
    }
};
