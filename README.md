# Aksara Peduli Kemdiktisaintek ITERA

Website informasi Program Aksara Peduli Kemdiktisaintek Institut Teknologi Sumatera di Desa Tulung Singkip. Halaman dirender di server dengan Go, jadi HTML-nya utuh untuk mesin pencari dan ringan di semua perangkat. Tidak ada framework JavaScript.

## Preview

https://bariqpriyadi.github.io/aksaradesa-tulungsigkip-kmitera-2026/

GitHub Pages tidak bisa menjalankan Go, jadi preview memakai hasil ekspor statis dari server yang sama. Saat sudah ada VPS atau server ITERA, jalankan `backend/cmd/server` di sana. Lihat bagian Deploy.

Aktifkan sekali di GitHub: Settings > Pages > Source: **GitHub Actions**.

## Menjalankan

Butuh Go 1.22 atau lebih baru.

```bash
make dev      # http://localhost:8080, template dan data dimuat ulang tiap request, tahun draf ikut tampil
make test     # gofmt, go vet, go test
make pages    # ekspor statis seperti di GitHub Pages ke dist/
make watermark IN=foto-asli/pelatihan   # watermark foto dokumentasi, butuh Python 3 + Pillow (+ pillow-heif untuk HEIC)
make tahun-baru TAHUN=2027              # siapkan tahun baru sebagai draf (lihat Tahun baru)
```

## Struktur

```
backend/                Go (tanpa dependensi luar)
  cmd/server/           server HTTP: halaman, file statis, API JSON
  cmd/export/           ekspor semua halaman ke HTML statis (GitHub Pages)
  internal/content/     model konten dan pemuat JSON
  internal/news/        pencarian Google News lewat RSS, dengan cache
  internal/web/         router, render template, SEO (sitemap, JSON-LD)
  data/site.json        identitas, logo navbar dan footer, alamat, media sosial
  data/2026/*.json      konten per tahun: beranda, tentang, program, belanja, panduan, berita, dokumentasi
                        (folder berisi berkas DRAF hanya tampil di server lokal)
frontend/
  templates/            base.html, partials/, pages/ (html/template)
  icons/                ikon SVG garis, disisipkan langsung ke HTML
  static/               css/, js/, fonts/ (Poppins), img/, video/
  static/img/2026/      foto per tahun: dokumentasi/, dosen/, foto/, program/
  static/img/           logo/, footer/, pola/ dipakai semua tahun
  static/game/          game Jelajah Desa: jelajah.js, jaga.js (penjaga layar muat), jelajah.css, three.min.js (r128, MIT), font piksel (OFL)
tools/watermark/        watermark foto dokumentasi (Python + Pillow) dan pengaturannya
scripts/tahun-baru.sh   menyalin data tahun terbaru menjadi draf tahun baru (make tahun-baru)
tools/pola/             pembuat pola batik dan tapis piksel (SVG) untuk latar situs
VERSION                 versi situs
```

## Route

| Halaman | Route |
|---|---|
| Beranda | `/2026/` (`/` dialihkan ke tahun terbaru) |
| Tentang | `/2026/tentang/` |
| Rincian tentang | `/2026/tentang/{latar-belakang, itera, aksara-peduli, lokasi, masyarakat, program-2026, km-itera, lppm-itera, personalia, mitra}/` |
| Program | `/2026/program/` |
| Game Jelajah Desa | `/2026/program/jelajah-desa/` |
| Belanja | `/2026/belanja/`, produk `/2026/belanja/{slug}/` |
| Panduan & FAQ | `/2026/panduan/` |
| Berita | `/2026/berita/`, artikel `/2026/berita/{slug}/` |
| Dokumentasi | `/2026/dokumentasi/` |
| API | `/api/site`, `/api/2026`, `/api/2026/berita` (hanya di server Go) |

## Tahun baru

Situs bisa memuat beberapa tahun sekaligus. Setiap tahun punya folder data sendiri (`backend/data/2026/`) dan folder foto sendiri (`frontend/static/img/2026/`); logo, footer, dan pola di `frontend/static/img/` dipakai semua tahun. Kode backend dan template tidak perlu diubah.

1. Jalankan `make tahun-baru TAHUN=2027`. Data tahun terbaru disalin ke `backend/data/2027/` bersama berkas `DRAF`, dan folder `frontend/static/img/2027/` dibuat.
2. Ganti isi JSON di `backend/data/2027/`. Teks `{tahun}` di file data otomatis menjadi tahun foldernya, jadi tautan `"/{tahun}/program/"`, slug `program-{tahun}`, dan judul `Program {tahun}` tidak perlu diubah. Tanggal dan cerita kegiatan tetap ditulis biasa.
3. Taruh foto baru di `frontend/static/img/2027/` lalu ganti path `img/2026/...` di JSON. Foto 2026 tetap tampil selama path-nya belum diganti.
4. Lihat hasilnya dengan `make dev` di `http://localhost:8080/2027/`. Tahun yang masih draf hanya tampil di server lokal (`-dev` atau `-draf`), tidak ikut `make pages`, `make export`, maupun GitHub Pages.
5. Kalau sudah siap, hapus `backend/data/2027/DRAF` lalu push. Beranda (`/`) pindah ke 2027, dan halaman 2026 tetap ada di `/2026/`. Begitu ada lebih dari satu tahun yang tayang, navbar mendapat dropdown "Tahun pelaksanaan" di ujung kanan: tombolnya menampilkan tahun yang sedang dibuka, isinya tautan ke beranda setiap tahun. Di menu HP dropdown ini tampil sebagai baris "Tahun pelaksanaan". Selama baru satu tahun yang tayang, dropdown ini tidak tampil.

`belanja.json` boleh tidak ada; tanpa file itu tahun tersebut tidak punya halaman Belanja. Game Jelajah Desa dibuat khusus untuk Desa Tulung Singkip (peta, tokoh, dan dialognya ada di `jelajah.js`); kalau desanya berganti, kosongkan `title` di bagian `game` pada `program.json` dan `beranda.json` untuk menyembunyikannya. Alamat GitHub Pages mengikuti nama repo (`.../aksaradesa-tulungsigkip-kmitera-2026/2027/`). Untuk alamat tanpa angka tahun, ganti nama repo (workflow Pages mengikuti nama repo, `make pages` perlu disesuaikan) atau pakai domain sendiri.

## Mengubah konten

Semua isi ada di `backend/data/`. Hal-hal yang perlu diketahui:

- **Gambar:** `{"src": "img/...", "alt": "..."}`, path relatif ke `frontend/static/`. Tanpa `src`, yang tampil adalah placeholder berwarna berlabel `alt`; `tone` mengatur warnanya (`green`, `ink`, `paper`, `sand`, `leaf`). Untuk gambar teknik atau foto produk yang tidak boleh terpotong, tambahkan `"fit": "contain"`.
- **Isi halaman rincian** (`body`) berupa blok: `p`, `h2`, `h3`, `ul`, `ol`, `table`, `figure`, `quote`, dan `link` (tombol ke situs luar: `text` sebagai label, `url` sebagai tujuan, dibuka di tab baru).
- **Berita:** halaman berita menggabungkan artikel di `berita.json`, liputan media lain di `coverage` (`title`, `url`, `source`, `date`, `summary`; kartunya membuka situs aslinya di tab baru), dan hasil Google News untuk `keyword`, diurutkan dari yang terbaru. Hasil Google News yang sama dengan liputan di `coverage` tidak ditampilkan dua kali. Artikel dummy bisa dihapus setelah pemberitaan nyata muncul.
- **Logo footer:** tambahkan entri di `footerLogos` pada `site.json`. Bina Desa selalu tampil paling kanan. Isi `compact` untuk versi ringkas di layar kecil, misalnya lambang Kemendiktisaintek tanpa tulisan. `tier` mengelompokkan logo menjadi baris rata tengah (1 kementerian, 2 ITERA, 3 organisasi mahasiswa) sampai layar cukup lebar untuk satu baris (86em, sekitar 1376 px); Bina Desa ikut tingkat terakhir. Kalau menambah logo, cek lagi lebar satu barisnya.
- **Produk** (`beranda.json`, bagian `products`): satu daftar untuk beranda, section Belanja halaman Program, dan halaman Belanja. `slug` memberi produk halamannya sendiri di `/2026/belanja/{slug}/` (tombol Belanja di kartu mengarah ke sana), `category` mengacu ke kategori di `belanja.json`, `summary` penjelasan singkat saat kartu disorot, `description` teks panjang di halaman produk (satu paragraf per entri; tanpa ini yang tampil `summary`), `price` dan `unit` harga beserta satuannya, `status` misalnya "Tersedia", `facts` pasangan `label` dan `value` di halaman produk, `image` foto utama, dan `images` foto tambahan.
- **Halaman Belanja** (`belanja.json`): judul, `lead`, foto `hero`, `categories` untuk tombol saring (etalase juga punya kotak cari dan pilihan urutan: unggulan, harga, nama; pilihan tersimpan di alamat, misalnya `?cari=abon&kategori=olahan-lele&urut=harga-naik`), langkah `order.steps`, dan section `origin`. Tombol Pesan membuka WhatsApp kalau `order.via` berisi `"whatsapp"` atau `order.whatsapp` terisi, dengan pesan awal dari `order.message` (`{produk}` diganti nama produk); selain itu `order.instagram` (nama akun, membuka DM), lalu `url` produk. Tanpa semuanya tombol Pesan tidak tampil. Karena repo ini publik, nomor WhatsApp sebaiknya tidak ditulis di `belanja.json`: isi secret repo `AKSARA_WA` (Settings, Secrets and variables, Actions) dengan nomor 08... atau 628..., dan workflow Pages memakainya saat ekspor. Untuk server sendiri, jalankan dengan variabel lingkungan `AKSARA_WA`. Tanpa nomor, tautan `wa.me/?text=...` membuka WhatsApp dengan pesan yang sudah terisi dan pembeli memilih sendiri chat tujuannya. Nomornya tetap terlihat di halaman situs, jadi pakai nomor khusus pesanan. Kalau `shop.url` di `program.json` berisi tautan luar, tombol di halaman Program mengarah ke sana; selain itu ke halaman Belanja.
- **Hero beranda** (`beranda.json`, bagian `hero`): `title`, `lead`, tombol `cta`, dan video latar. `video` adalah MP4 (H.264) di `static/video/` yang diputar tanpa suara dan berulang, juga bagi pengunjung yang memilih gerak dikurangi; tombol bulat di hero menjedanya, dan video berhenti saat hero tidak terlihat. `videoHigh` adalah video yang sama dalam ukuran lebih tajam, dengan jumlah dan urutan bingkai yang sama: setelah 10 detik berputar tanpa tersendat, bila perangkat dan sinyal cukup kuat (bukan mode hemat data, jaringan 4G, kecepatan unduh minimal 2 Mbps, memori minimal 2 GB, minimal 4 inti), berkas ini dimuat diam-diam lalu menggantikan `video` tepat di detik yang sama. Sekarang `video` berisi `profil-360p.mp4` dan `videoHigh` berisi `profil-480p.mp4` (tanpa suara dan metadata). `youtube` berisi ID video YouTube untuk tautan "Tonton dengan suara". Lapisan gelap dari bawah menjaga judul tetap terbaca di atas teks pembuka video. Kalau `video` kosong, hero memutar video YouTube itu langsung. Isi `youtube` dengan ID video YouTube (bagian setelah `v=` di alamatnya): video diputar tanpa suara dan berulang lewat youtube-nocookie.com, dimuat setelah halaman siap (paling lambat 2,5 detik), berhenti saat hero tidak terlihat, dan tetap berputar sendiri walau pengunjung memilih gerak dikurangi; tombol bulat di hero menjedanya. Pemutar diperiksa dua kali per detik: video yang belum mulai diminta berputar lagi, dan waktu video yang berjalan juga dihitung sebagai sedang berputar. Mutu video mengikuti ukuran pemutar, karena YouTube memilih mutu dari ukuran itu: pemutar mulai seukuran 360p lalu diperbesar dengan CSS menutupi hero; setelah 10 detik berputar tanpa tersendat, dan bila perangkat serta sinyal cukup kuat (bukan mode hemat data, jaringan 4G, kecepatan unduh minimal 2 Mbps, memori minimal 2 GB, minimal 4 inti), pemutar dibesarkan ke 720p di HP atau 1080p di layar lebar sehingga YouTube bisa naik ke HD. Di HP berlayar rapat, pemutar awal sedikit di atas 360p karena YouTube meminta tinggi pemutar minimal 200 piksel. `poster` tampil sampai video berputar 2,5 detik, saat dijeda, dan saat video tersendat, jadi pakai cuplikan dari video yang sama. `videoWebm` (tidak wajib) dicoba lebih dulu dari `video`.
- **Latar belakang di beranda** (`beranda.json`, bagian `background`): `short` adalah versi singkat yang menggantikan `text` di layar kecil.
- **Ajakan main game di beranda** (`beranda.json`, bagian `game`): pita gelap di antara foto kolam dan Produk hasil desa. `title` tampil sebagai judul besar selebar layar dan `text` satu kalimat ajakan. `video` berisi cuplikan permainan MP4, `videoWebm` versi WebM yang dicoba lebih dulu, dan `poster` gambar yang tampil sebelum cuplikan diputar. Cuplikan tanpa suara, baru dimuat dan diputar saat terlihat di layar, bisa dijeda dengan tombol bulat di pojoknya, dan tidak berputar sendiri kalau perangkat meminta gerak dikurangi. Tanpa `video`, yang tampil `image`. `points` berisi angka sorotan di samping cuplikan; tiap entri punya `num` (misalnya `16`) dan `label` (misalnya `misi berantai bersama warga dan tim KKN`). Kalau jumlah misi, minigame, atau tokoh di game berubah, ubah juga angkanya. Tombol Main sekarang selalu ke halaman game tahun yang sama, misalnya `/2026/program/jelajah-desa/`. Kosongkan `title` untuk menyembunyikan pita ini.
- **Personalia** (`tentang.json`, bagian `personalia`): `group` menentukan kelompok, misalnya `Dosen` atau `Mahasiswa`. Tiap kelompok tampil sebagai section sendiri, berurutan sesuai kemunculan pertamanya di daftar. Beri `"lead": true` pada ketua atau koordinator: ia tampil di tengah barisan tiga orang, atau di baris sendiri di atas anggota lain.
- **Game Jelajah Desa** (`program.json`, bagian `game`): `title` dan `text` tampil di section Program beserta cuplikan game dan tombol Main sekarang; halaman `/2026/program/jelajah-desa/` hanya berisi layar game. Kode game ada di `frontend/static/game/jelajah.js`, sama dengan artifact minigame; elemen `.stage` membawa `data-site` dan `data-shop` supaya tautan Keluar dan Belanja tetap di situs. Mesin 3D dan font piksel disimpan di repo, jadi halaman ini tidak memuat apa pun dari luar. Sebelum mesin 3D, halaman memuat `game/jaga.js`, skrip kecil berbahasa JavaScript lama yang tetap jalan di browser tua: kalau browser terlalu lama, skrip game gagal dimuat atau error, atau tab sebelumnya mogok karena memori HP habis, layar muat menampilkan pesan dan tombol Muat ulang, bukan diam di "Mengunduh mesin 3D". Di bawah layar game tercantum perangkat yang disarankan: iPhone XR atau yang lebih baru, atau HP Android dengan RAM 3 GB ke atas.
- **Dropdown navigasi** dibuat otomatis: Tentang dari `sections`, Program dari `programs` (plus Belanja dan Jelajah Desa), Dokumentasi dari kategori yang punya item.
- **Media sosial** (`site.json`, `socials`): ikon yang tersedia `globe`, `instagram`, `tiktok`, `youtube`, `mail`. Untuk email, isi `url` dengan `mailto:alamat@contoh`. Tautan dengan `url` kosong atau `#` belum tampil, dan organisasi tanpa tautan aktif ikut disembunyikan.

## Watermark dokumentasi

Setiap foto dokumentasi diberi logo ITERA dan Bina Desa berwarna putih di kiri atas, serta akun Instagram dan TikTok Bina Desa beserta ikonnya di kiri bawah, satu akun per baris. Semua tanda putih diberi bayangan tipis agar tetap terbaca di foto yang terang. Watermark menyatu dengan file, jadi ikut terbawa saat foto diunduh.

1. Taruh foto asli di `foto-asli/` (diabaikan git), boleh dalam subfolder per kategori.
2. Jalankan dari akar repo: `make watermark IN=foto-asli/pelatihan OUT=frontend/static/img/2026/dokumentasi/pelatihan`. Tanpa `OUT`, hasilnya masuk ke `frontend/static/img/<tahun terbaru>/dokumentasi/`.
3. Hasilnya WebP dengan sisi terpanjang 1600 px, sudah diputar sesuai kamera, dan tanpa metadata (lokasi GPS ikut terhapus), ditambah thumbnail 800x450 di subfolder `thumb/` untuk grid galeri. Thumbnail foto tegak dipotong sedikit di atas tengah.
4. Di `dokumentasi.json`, isi `image.src` dengan thumbnail dan `full` dengan foto utuhnya:

```json
{ "kind": "foto", "title": "Pengisian air kolam bioflok", "category": "pemasangan-alat", "date": "2026-11-15",
  "image": { "src": "img/2026/dokumentasi/pemasangan-alat/thumb/pengisian-air.webp", "alt": "Air dialirkan ke kolam bioflok", "width": 800, "height": 450 },
  "full": "img/2026/dokumentasi/pemasangan-alat/pengisian-air.webp" }
```

Dua foto pertama tiap kategori juga tampil di etalase beranda, jadi pilih foto mendatar untuk posisi itu.

Logo, nama akun, font, ukuran maksimum, kualitas foto, dan kualitas thumbnail (`thumbQuality`) diatur di `tools/watermark/watermark.json`. `layout` bernilai `stack` (satu akun per baris, akun pertama paling atas) atau `row` (semua akun dalam satu baris). Untuk video, buat lapisan watermark seukuran video lalu tempelkan dengan ffmpeg sebelum diunggah:

```bash
python3 tools/watermark/watermark.py --overlay 1920x1080 -o overlay.png
ffmpeg -i video.mp4 -i overlay.png -filter_complex overlay -c:a copy video-wm.mp4
```

## Deploy ke server

```bash
cd backend
go build -o ../bin/server ./cmd/server
../bin/server -addr :8080 -site-url https://binadesa.itera.ac.id
```

Jalankan dari folder `backend/` (atau atur `-frontend` dan `-data`). Kalau situs berada di sub-folder, tambahkan `-base /sub-folder`. Di server, Google News diambil saat halaman dibuka dan disimpan 30 menit.

## Desain

- Tema terang. Font Poppins (dihosting sendiri).
- Warna utama Hijau Daun `#1E5B3A` dari logo Bina Desa, Tinta `#0E1411`, Kertas `#F5F4EF`, dan aksen Pucuk `#B9DB8F` khusus di latar gelap. Biru Kemdiktisaintek dan emas ITERA sengaja tidak dipakai supaya ketiga logo tetap terpisah.
- Pergantian section memakai gambar selebar layar dan blok warna, bukan kartu mengambang.
- Pola batik dan tapis piksel (`static/img/pola/`, dibuat oleh `python3 tools/pola/gen.py`): kotak membulat seperti lambang ITERA disusun ala tenun tapis Lampung. `batik.svg` adalah ubin batik berulang seperti batik seragam sekolah: lambang ITERA dan logo Bina Desa (disederhanakan jadi satu warna) bergantian di dalam bingkai ketupat. Sisi bingkai berupa garis putus dan deretan kait tapis siku-siku dengan kotak di tiap sudut; siger (siluet padat dengan sembilan pucuk) bertengger di ujung atas, dan garis bingkai berhenti di tepi siger lewat mask. Di titik pertemuan antarbingkai ada kotak dari empat kait siku-siku, dan di celahnya jalur sirkuit dengan titik via. Batik dipakai samar di footer dan di blok putih, kertas, hijau, atau hitam. Saat halaman dirender, `internal/web/pola.go` memberi kelas `pola`: blok bersebelahan yang warnanya sama berpola bersama, sedangkan dua blok bersebelahan yang warnanya berbeda tidak pernah sama-sama berpola, termasuk putih dan kertas (kepala halaman dengan pita dihitung berpola, foto dihitung polos). Dalam aturan itu sebanyak mungkin blok diberi pola, kelompok beberapa blok didahulukan, dan kalau sama banyak, blok yang lebih atas yang diberi pola. `main.js` menyelaraskan posisi pola setiap blok dengan halaman (`--pola-y`), jadi motifnya menyambung tanpa terpotong di batas blok. Ukuran ubinnya 176 px, 132 px di HP. `pita.svg` (Hijau Daun dan Kertas) menutup kepala halaman dan membuka footer; `medali.svg` (belah ketupat bergaris putus dengan siger di atasnya) ada di kepala halaman tanpa foto. Warna `batik.svg` dan `medali.svg` diatur dari CSS lewat mask, jadi tetap dalam palet. Gambar rancangan berlatar putih (`fit: contain`) di blok split dicampur dengan `multiply` supaya batik terlihat di baliknya.
- Tanpa emoji sebagai ikon, tanpa teks abu-abu di bawah judul, dan tanpa em dash.

## Versi

Setiap commit adalah satu versi (SemVer). Nomornya ada di `VERSION`, catatannya di [`CHANGELOG.md`](CHANGELOG.md), dan tag `vX.Y.Z` dibuat otomatis oleh workflow "Tag versi". Versi yang berjalan tampil di footer.
