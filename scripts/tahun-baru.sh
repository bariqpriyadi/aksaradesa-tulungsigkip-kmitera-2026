#!/bin/sh
# Menyiapkan tahun baru dari tahun terbaru, sebagai draf.
# Dipanggil lewat Makefile dari akar repo: make tahun-baru TAHUN=2027
set -eu

dari=${1:-}
ke=${2:-}

case $ke in
  [0-9][0-9][0-9][0-9]) ;;
  *) echo "Tulis tahun barunya, misalnya: make tahun-baru TAHUN=2027" >&2; exit 1 ;;
esac
if [ -z "$dari" ] || [ ! -d "backend/data/$dari" ]; then
  echo "Folder data tahun terbaru tidak ditemukan (backend/data/$dari)." >&2; exit 1
fi
if [ -e "backend/data/$ke" ]; then
  echo "backend/data/$ke sudah ada. Tulis tahun barunya, misalnya: make tahun-baru TAHUN=$((dari + 1))" >&2; exit 1
fi

cp -R "backend/data/$dari" "backend/data/$ke"
cat > "backend/data/$ke/DRAF" <<TEKS
Tahun $ke masih draf: tidak ikut diekspor ke GitHub Pages, tapi tampil di make dev.
Hapus berkas ini kalau isinya sudah siap tayang.
TEKS
mkdir -p "frontend/static/img/$ke"

cat <<TEKS
Tahun $ke disiapkan sebagai draf dari data $dari.

1. Isi backend/data/$ke/ masih isi $dari. Ganti teks, tanggal, berita,
   dokumentasi, personalia, dan produknya. Tautan yang memakai {tahun}
   sudah otomatis menunjuk ke $ke.
2. Taruh foto baru di frontend/static/img/$ke/ (dokumentasi, dosen, foto,
   program), lalu ganti path img/$dari/... di JSON. Foto $dari tetap tampil
   selama path-nya belum diganti.
3. Lihat hasilnya dengan make dev di http://localhost:8080/$ke/.
4. Kalau sudah siap tayang, hapus backend/data/$ke/DRAF. Setelah itu
   beranda (/) pindah ke $ke dan $dari menjadi arsip.
TEKS
