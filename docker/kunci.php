<?php
// Pastikan APP_KEY sah (base64: + 32 bait). Jika kosong/salah format, terbitkan kunci
// tetap daripada DB_PASSWORD supaya sama pada setiap kali server bermula.
$k = trim((string) getenv('APP_KEY'), " \t\r\n\"'");
if (str_starts_with($k, 'base64:')) {
    $bait = base64_decode(substr($k, 7), true);
    if ($bait !== false && strlen($bait) === 32) {
        echo $k;
        return;
    }
}
fwrite(STDERR, "APP_KEY tiada atau tidak sah; guna kunci terbitan.\n");
echo 'base64:' . base64_encode(hash('sha256', 'kembara-app-key:' . getenv('DB_PASSWORD'), true));
