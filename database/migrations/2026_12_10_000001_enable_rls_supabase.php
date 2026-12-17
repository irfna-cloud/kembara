<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Supabase mendedahkan schema "public" melalui Data API (anon key).
 * Hidupkan Row Level Security tanpa sebarang polisi pada semua jadual:
 * akses Data API ditolak, manakala Laravel (pemilik jadual "postgres")
 * tetap boleh membaca dan menulis kerana pemilik memintas RLS.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() !== 'pgsql') {
            return;
        }

        foreach ($this->jadual() as $nama) {
            DB::statement('ALTER TABLE public."'.$nama.'" ENABLE ROW LEVEL SECURITY');
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() !== 'pgsql') {
            return;
        }

        foreach ($this->jadual() as $nama) {
            DB::statement('ALTER TABLE public."'.$nama.'" DISABLE ROW LEVEL SECURITY');
        }
    }

    /** @return list<string> */
    private function jadual(): array
    {
        return array_map(
            fn ($r) => $r->relname,
            DB::select("select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r'"),
        );
    }
};
