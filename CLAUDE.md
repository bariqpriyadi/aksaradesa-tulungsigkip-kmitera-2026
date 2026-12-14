# Aksara Peduli Kemdiktisaintek ITERA

Website Go (render di server) dengan ekspor statis untuk GitHub Pages. Lihat README.md untuk struktur dan perintah.

## Aturan desain (wajib)

- Tema terang, font Poppins. Warna: Hijau Daun `#1E5B3A`, Tinta `#0E1411`, Kertas `#F5F4EF`, Pucuk `#B9DB8F` (hanya di latar gelap). Jangan pakai biru atau emas.
- Pergantian section memakai gambar selebar layar dan blok warna, bukan kartu mengambang.
- Tanpa emoji sebagai ikon (pakai SVG di `frontend/icons/`), tanpa gradien dekoratif, tanpa tombol huruf kapital semua, tanpa teks abu-abu di bawah judul.
- Jangan pakai em dash (U+2014) atau en dash (U+2013) di teks mana pun. Tes `TestEveryPageRenders` memeriksanya.
- HTML semantik: satu `<h1>` per halaman, `header`/`nav`/`main`/`section`/`article`/`footer`.

## Versi dan commit (wajib)

Setiap commit adalah satu versi:

1. **Naikkan isi `VERSION`** sesuai SemVer:
   - PATCH untuk perbaikan, teks, atau tampilan kecil;
   - MINOR untuk halaman, section, atau fitur baru;
   - MAJOR untuk perubahan route atau format data yang tidak kompatibel.
2. **Tambahkan entri di `CHANGELOG.md`** dengan bagian Ditambahkan / Diubah / Diperbaiki / Dihapus.
3. **Jalankan `make test`** sebelum commit.
4. **Tulis pesan commit** dengan format `vX.Y.Z: ringkasan singkat`, lalu isi body yang menjelaskan apa dan kenapa.
5. **Tag dibuat otomatis** oleh workflow "Tag versi" untuk commit berawalan `vX.Y.Z:`.
6. **Push branch.**
