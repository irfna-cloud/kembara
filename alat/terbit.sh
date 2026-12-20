#!/usr/bin/env sh
# Arahan bina Render Static Site: salin fail laman sahaja ke dist/ (alat, docker dan lain-lain tidak diterbitkan).
# Semua *.html di akar disalin, jadi halaman baharu tidak tertinggal.
set -e
rm -rf dist
mkdir dist
cp ./*.html style.css script.js sw.js dist/
cp -r assets dist/assets
ls dist
