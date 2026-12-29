# Changelog

Semua perubahan penting dicatat di sini. Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/), dan nomor versi mengikuti [Semantic Versioning](https://semver.org/lang/id/):

- **MAJOR (1.0.0):** perubahan besar yang tidak kompatibel, misalnya struktur route atau format data berubah.
- **MINOR (0.x.0):** fitur, halaman, atau section baru.
- **PATCH (0.0.x):** perbaikan bug, teks, atau tampilan kecil.

## [0.37.1] - 2026-12-29
### Diperbaiki
- Kolam bioflok di game Jelajah Desa kini empat, sesuai video lokasi. Sebelumnya masih enam dan dua di antaranya bermotif bata. Keempat kolam tersusun 2x2: kolam barat laut bermotif bata dan berada di samping spanduk, tiga lainnya berdinding jaring. Alat pakan otomatis tiap kolam menghadap simpang di tengahnya.
- Pagar kolam dipersempit mengikuti empat kolam, jadi lahan di antara pagar barat dan kandang maggot kini berupa sawah. Spanduk, serai, sensor IoT, Bu Wati, Mang Udin, Lek Dodo, dan titik foto kolam ikut digeser. Letak kandang maggot dan rak hidroponik tetap.

## [0.37.0] - 2026-12-29
### Diubah
- Area program di game Jelajah Desa disusun ulang mengikuti video lokasi:
  - Kolam bioflok kini mirip aslinya: dinding jaring besi hitam dengan tali putih zig-zag (dua kolam bermotif bata oranye), bibir terpal biru, alas cincin beton, buih aerator, dan tali putih melintang. Tiap kolam punya alat pakan otomatis di tiang kayu. Kolam di minigame Tangkap Lele ikut berubah.
  - Sisi pagar bambu yang menghadap warung kini terbuka, hanya ada tiang paranet. Pagar bambu tetap ada di utara, barat, dan timur.
  - Pojok timur di dalam pagar berisi gubuk terpal biru beratap seng dengan bak beton di depannya, rak hidroponik berangka besi putih beratap bening, dan bale bambu. Pak Haris pindah ke rak ini. Rak lama di luar pagar timur dihapus dan lahannya kini ditumbuhi pohon.
  - Ada rumpun serai di depan spanduk dan sawah empat petak di utara pagar.
  - Halaman belakang warung kini berisi gudang kayu berdinding bilah bambu yang menempel di dinding belakang warung, kandang kayu kecil, pasir bangunan, tumpukan bata, dan sebatang pohon. Pohon dan pisang yang dulu menghalangi pandangan dari warung ke kolam dihapus.
  - Kebun singkong di barat jalan setapak diganti barisan serai.
  - Dialog dan petunjuk misi ikut disesuaikan. Mas Andi menyebut kolam "di belakang warung", sedangkan Mang Udin dan misi hidroponik menunjuk rak di pojok timur kolam.

## [0.36.0] - 2026-12-15
### Ditambahkan
- Dropdown "Tahun pelaksanaan" di ujung kanan navbar. Tombolnya menampilkan tahun yang sedang dibuka (misalnya 2026), dan dropdown-nya berjudul "Tahun pelaksanaan" dengan tautan ke beranda setiap tahun; tahun yang sedang dibuka ditandai hijau. Di menu HP tampil sebagai baris "Tahun pelaksanaan" yang bisa dibuka. Dropdown ini baru muncul kalau ada lebih dari satu tahun yang tayang (tahun draf tidak dihitung), jadi situs sekarang belum menampilkannya.

### Dihapus
- Strip arsip di atas header dan daftar tahun di footer dari v0.35.0, digantikan dropdown di navbar. Keduanya belum pernah tampil di situs karena baru ada satu tahun.

## [0.35.0] - 2026-12-15
### Ditambahkan
- Persiapan tahun baru tanpa mengubah kode: `make tahun-baru TAHUN=2027` menyalin data tahun terbaru ke `backend/data/2027/` sebagai draf, membuat folder foto `frontend/static/img/2027/`, dan menampilkan langkah berikutnya (`scripts/tahun-baru.sh`).
- Tahun draf: folder tahun yang berisi berkas `DRAF` hanya tampil di server lokal (`make dev`, atau server dengan `-draf`), tidak ikut ekspor dan GitHub Pages. Jadi tahun baru yang belum siap tidak langsung menggantikan beranda.
- Penanda `{tahun}` di file data tahunan, yang diganti dengan tahun foldernya saat dimuat. Tautan tombol hero beranda, slug dan judul "Program {tahun}", serta pengantar Personalia kini memakainya, jadi salinan untuk 2027 otomatis menunjuk ke 2027.
- Arsip tahun: halaman tahun lama menampilkan strip hijau di atas header ("Ini arsip tahun 2026. Lihat tahun 2027"), dan footer menampilkan daftar tahun program dengan tahun yang sedang dibuka ditandai. Keduanya baru muncul kalau ada lebih dari satu tahun yang tayang, jadi situs saat ini tidak berubah.

### Diubah
- Foto per tahun dipindah ke `frontend/static/img/2026/` (`dokumentasi/`, `dosen/`, `foto/`, `program/`); `logo/`, `footer/`, dan `pola/` tetap di `img/` karena dipakai semua tahun. Gambar sampul game pindah ke `static/game/` bersama berkas game lainnya. Default `OUT` di `make watermark` mengikuti folder tahun terbaru.
- Judul video profil di hero beranda dan nama desa di halaman game kini diambil dari `site.json` (`village`), tidak lagi ditulis di `main.js` dan template.
- README punya bagian baru "Tahun baru" berisi langkah-langkahnya.

## [0.34.9] - 2026-12-15
### Diperbaiki
- Blok putih dan blok kertas yang bersebelahan tidak lagi sama-sama berpola. Sejak v0.34.7 keduanya dihitung satu warna, padahal di layar warnanya jelas berbeda, misalnya "LPPM ITERA" (putih) dan "Personalia" (kertas) di halaman Tentang. Kini putih dan kertas dihitung warna berbeda: di halaman Tentang "LPPM ITERA" polos dan "Personalia" berpola. Blok yang benar-benar sewarna, seperti "Desa Tulung Singkip" dan "Masyarakat desa", tetap berpola bersama.

### Diubah
- Pengecualian v0.34.8 untuk rangkaian blok di bawah kepala halaman dicabut, karena dasarnya salah paham. Halaman Personalia kembali seperti v0.34.6 (bagian Dosen dan blok "Tentang lainnya" berpola), halaman Mitra desa memberi pola pada daftar mitra, dan halaman produk hanya memberi pola pada blok kertas di atas.
- Kalau dua pilihan sama banyak polanya, blok yang lebih atas yang diberi pola, seperti aturan lama sebelum v0.34.7.

## [0.34.8] - 2026-12-15
### Diperbaiki
- Halaman Personalia kehilangan batik di bagian pengantar, Dosen, dan Mahasiswa sejak v0.34.7, karena ketiga blok terang itu dihitung satu kelompok dan kelompok yang menempel di kepala halaman selalu dibuat polos. Kini rangkaian beberapa blok sewarna tepat di bawah kepala halaman boleh berpola (pita sudah memisahkannya dari kepala), dan blok hitam "Tentang lainnya" sesudahnya menjadi polos. Halaman Mitra desa ikut diperbaiki dengan cara yang sama. Satu blok saja di bawah kepala halaman tetap polos, jadi halaman lain tidak berubah.

## [0.34.7] - 2026-12-15
### Diubah
- Blok bersebelahan yang warnanya sama (putih dan kertas dihitung sama) kini berpola bersama, tidak lagi yang satu berpola dan yang lain polos. Contohnya "Desa Tulung Singkip" dan "Masyarakat desa" di halaman Tentang. Dua blok bersebelahan yang warnanya berbeda tetap tidak sama-sama berpola. `internal/web/pola.go` kini memilih sebanyak mungkin blok untuk diberi pola dalam aturan itu, dengan kelompok beberapa blok didahulukan.
- Motif batik kini menyambung mulus melewati batas blok: `main.js` menyelaraskan posisi pola setiap blok dengan halaman (`--pola-y`), jadi pola tidak lagi mulai ulang di atas setiap blok.

## [0.34.6] - 2026-12-15
### Dihapus
- Hiasan sudut tapis siku-siku di pojok blok berpola dan footer (v0.34.4) beserta berkas `static/img/pola/sudut-*.svg`. Pola kembali seperti v0.34.3, dengan ubin batik yang lebih kecil dari v0.34.5.

## [0.34.5] - 2026-12-15
### Diubah
- Ubin batik diperkecil lagi dari 224 px menjadi 176 px (di HP dari 168 px menjadi 132 px). Hiasan sudut tetap berukuran sama.

## [0.34.4] - 2026-12-15
### Ditambahkan
- Hiasan sudut tapis siku-siku di keempat pojok setiap blok berpola dan di footer, seperti hiasan pojok di rancangan tim: kotak siku di sudut, pita pucuk rebung di sepanjang kedua tepi yang berujung ketupat, dan garis siku yang menjorok ke dalam. Ada empat berkas `static/img/pola/sudut-*.svg` (satu per pojok, karena mask CSS tidak bisa membalik gambar), dibuat oleh `tools/pola/gen.py`. Ukurannya 136 px (72 px di HP) dan warnanya tetap dalam palet.

## [0.34.3] - 2026-12-15
### Diubah
- Siger di pola batik dikembalikan ke posisi awalnya di ujung atas bingkai ketupat (seperti v0.34.0), tetap dengan siluet padat yang lebih jelas. Garis bingkai kini berhenti tepat di tepi siger (lewat mask yang mengikuti bentuknya), jadi siger tampak bertengger di ujung ketupat seperti di rancangan.
- Sisi bingkai ketupat kini memakai kait tapis siku-siku seperti hiasan sudut di rancangan tim: garis putus di luar, lalu deretan kait di atas garis dasar dengan kotak di setiap sudut, menggantikan barisan titik piksel.
- Titik pertemuan empat bingkai kini berupa kotak dari empat kait siku-siku dengan titik via di tengah, menggantikan bintang piksel.
- Ketupat kecil di ujung bawah bingkai dinaikkan sedikit supaya tidak menabrak sudut bingkai, dan logo Bina Desa kembali ke ukuran dan posisi semula.

## [0.34.2] - 2026-12-15
### Diubah
- Pola batik tidak lagi dipasang di semua blok sekaligus. Saat halaman dirender, blok diberi kelas `pola` secara selang-seling (`internal/web/pola.go`), jadi dua blok yang berdampingan tidak pernah sama-sama berpola, misalnya blok permainan yang hitam dan blok produk yang hijau di beranda. Kepala halaman yang berpita dihitung sudah berpola, sedangkan foto dan hero dihitung polos. Footer tetap berpola.

## [0.34.1] - 2026-12-15
### Diubah
- Siger di pola batik kini berupa siluet padat dengan sembilan pucuk, pita lengkung, dan lubang hias, menggantikan siger dari titik piksel yang kurang terlihat. Ukurannya juga lebih besar di kedua bingkai. Logo Bina Desa digeser sedikit ke bawah supaya sigernya tidak menabrak matahari.
- Ubin batik diperkecil dari 320 px menjadi 224 px (di HP dari 240 px menjadi 168 px), supaya motifnya tidak terasa terlalu besar.

## [0.34.0] - 2026-12-15
### Ditambahkan
- Pola batik `static/img/pola/batik.svg` dengan lambang ITERA dan logo Bina Desa yang menyatu ke motif, seperti batik seragam sekolah yang mengulang lambang daerah. Ubin 320 px berisi bingkai ketupat bergaris putus yang bergantian: lambang ITERA (73 kotak membulat, digambar ulang dari logo resminya) dengan kisi kotak yang mengecil di sekelilingnya, dan logo Bina Desa yang disederhanakan jadi satu warna (matahari, panel surya, lele, ombak, cincin daun). Keduanya bermahkota siger, dengan ketupat tapis di bawahnya, dan jalur sirkuit serta titik via di antara bingkai sebagai unsur teknologi.
- Batik dipasang samar di semua blok putih, kertas, hijau, dan hitam, serta di footer, seperti latar PPLK ITERA. Di HP ubinnya 240 px.

### Diubah
- Gambar rancangan berlatar putih (`fit: contain`) di blok split kini menyatu dengan latar batik, tidak lagi tampak sebagai kotak putih.

### Dihapus
- `static/img/pola/tapis.svg`, digantikan oleh batik.

## [0.33.0] - 2026-12-14
### Ditambahkan
- Pola tapis piksel supaya bagian yang polos tidak kosong, dikembangkan dari rancangan tim (belah ketupat bergaris putus, lambang ITERA, siger) dengan acuan PPLK ITERA dan Pionir UGM. Kotak membulat seperti lambang ITERA disusun menjadi belah ketupat ala tenun tapis Lampung. Ada tiga bentuk di `static/img/pola/`, dibuat oleh `tools/pola/gen.py`:
  - pita tenun Hijau Daun dan Kertas di bawah setiap kepala halaman (dengan atau tanpa foto) dan di atas footer, menggantikan garis hijau tipis;
  - medali belah ketupat dengan siger di sisi kanan kepala halaman tanpa foto (Panduan, Berita, Dokumentasi);
  - pola berulang yang samar di semua blok hijau dan di footer.
- Warna pola tetap dalam palet situs (tanpa emas dan biru).

## [0.32.0] - 2026-12-14
### Ditambahkan
- Di halaman Berita dan beranda: liputan media lain. `berita.json` mendapat daftar `coverage` (judul, alamat, sumber, tanggal, ringkasan); kartunya membuka situs aslinya di tab baru. Isi pertama: liputan RRI "Mahasiswa Kembangkan Pertanian Terpadu Berbasis PLTS di Lampung Utara" (14 Desember 2026).
- Hasil Google News yang sama dengan liputan di `coverage` tidak ditampilkan dua kali.

## [0.31.0] - 2026-12-14
### Ditambahkan
- Di hero beranda: video profil kini disimpan di situs sendiri (`static/video/profil-360p.mp4` dan `profil-480p.mp4`, tanpa suara dan metadata), jadi tidak lagi bergantung pada pemutar YouTube. Video mulai dari 360p, lalu setelah 10 detik berputar tanpa tersendat, bila perangkat dan sinyal cukup kuat, berkas 480p dimuat diam-diam dan menggantikannya tepat di detik yang sama. Tautan "Tonton dengan suara" tetap mengarah ke YouTube.
- Data hero mendapat isian `videoHigh` untuk berkas video yang lebih tajam.

### Diubah
- Di hero beranda: lapisan gelap dari bawah dipertebal, dan judul serta kalimat pembuka diberi bayangan, supaya tetap terbaca di atas teks pembuka video. Video tidak dipotong.
- Video hero yang disimpan sendiri kini juga berputar sendiri bagi pengunjung yang memilih gerak dikurangi, dan berhenti saat hero tidak terlihat.
- Isian `video` kini didahulukan dari `youtube`; pemutar YouTube hanya dipakai bila `video` kosong.

## [0.30.0] - 2026-12-14
### Ditambahkan
- Di hero beranda: mutu video bertahap. Video YouTube mulai dari sekitar 360p supaya cepat tampil, lalu naik ke HD (720p di HP, 1080p di layar lebar) setelah 10 detik berputar tanpa tersendat, bila perangkat dan sinyal cukup kuat. Dalam mode hemat data, di jaringan 3G atau lebih lambat, dan di perangkat bermemori kecil, video tetap di mutu awal.

### Diubah
- Di hero beranda: gambar video baru ditampilkan setelah video berputar 2,5 detik, dan poster kembali tampil saat video tersendat, menggantikan lingkaran muat YouTube. Video diulang dengan melompat ke awal sesaat sebelum selesai, sehingga layar akhir YouTube tidak muncul.
- Di hero beranda: mutu tertinggi kini dibatasi 720p di HP dan 1080p di layar lebar (sebelumnya mengikuti ukuran layar, bisa lebih dari 1080p di HP berlayar rapat).

## [0.29.2] - 2026-12-14
### Diperbaiki
- Di hero beranda: video YouTube dilaporkan tidak berputar. Pemutarnya kini diperkuat: video tetap berputar sendiri walau perangkat pengunjung memilih gerak dikurangi (tombol bulat tetap bisa menjedanya), gambar video ditampilkan begitu waktunya berjalan walau pesan status dari YouTube tidak sampai, video yang belum mulai diminta berputar lagi tiap tiga detik, dan pemutar dimuat paling lambat 2,5 detik setelah halaman dibuka walau ada berkas lain yang lambat.

## [0.29.1] - 2026-12-14
### Ditambahkan
- Di hero beranda: tautan kecil "Tonton dengan suara" di samping tombol Lihat program, membuka video profil di YouTube pada tab baru, karena video di latar hero diputar tanpa suara.

## [0.29.0] - 2026-12-14
### Ditambahkan
- Di beranda: hero kini memutar video YouTube tim, "Desa Tulung Singkip - Aksara Mahasiswa", tanpa suara dan berulang di belakang judul, lewat youtube-nocookie.com. Videonya dimuat setelah halaman siap, berhenti saat hero digulir keluar layar, tidak berputar sendiri bagi pengunjung yang memilih gerak dikurangi, dan tombol jeda yang sudah ada kini mengendalikannya.
- Poster hero baru dari cuplikan video itu (kolam bioflok dari udara), tampil sampai video berputar dan saat dijeda.
- Isian `youtube` di bagian `hero` pada `beranda.json`, dengan penjelasannya di README.

### Dihapus
- Video placeholder profil di `static/video/` yang tidak dipakai lagi.

## [0.28.2] - 2026-12-14
### Ditambahkan
- Di footer: tautan kanal YouTube Aksara Peduli KM-ITERA Desa Tulung Singkip pada kelompok Bina Desa, menggantikan tempat YouTube yang sebelumnya belum tampil.

### Diubah
- Di dalam game: papan nama SMP memuat kedua nama yang tercatat di Google Maps untuk sekolah itu, "SMP N01 Tulung Singkip" dan "SMP Negeri 2 Blambangan Pagar". Papan di gedung memuat keduanya dalam dua baris, papan di tepi jalan dalam empat baris.

## [0.28.1] - 2026-12-14
### Diubah
- Di dalam game: papan nama SMP di gedung dan di tepi jalan kini bertuliskan "SMP Negeri 2 Blambangan Pagar", sesuai nama di peta desa yang dikirim tim.

## [0.28.0] - 2026-12-14
### Diubah
- Di dalam game: SMP pindah ke sisi selatan jalan, berseberangan sisi dengan kantor desa dan sebelum simpang ke lapangan bola, mengikuti letaknya di peta desa yang dikirim tim. Gedung tiga kelas, selasar, halaman upacara, tiang bendera, dan papan nama "SMP NEGERI" kini menghadap jalan dari selatan, dan Kopdes ada di seberangnya.
- Di dalam game: sosialisasi KKN dan rumah Mbah Sumi bergeser ke barat untuk memberi tempat bagi SMP. Jembatan kecil di selokan selatan dan patoknya ikut menyesuaikan.
- Di dalam game: kalau gedung SMP menutupi tokoh dari kamera, gedung dan selasarnya memudar dan atapnya hilang, seperti posko KKN, jadi kamera tidak menempel ke tokoh saat berada di halaman sekolah.
- Di peta besar: label SMP pindah ke selatan jalan.

### Ditambahkan
- Di dalam game: dua rumah warga dan beberapa pohon di bekas lahan SMP di utara jalan, seperti bangunan di seberang SMP pada peta desa.

### Dihapus
- Di dalam game: satu rumah warga di selatan jalan yang tertimpa SMP.

## [0.27.0] - 2026-12-14
### Ditambahkan
- Di dalam game: selokan berair kini ada di kedua tepi jalan. Selokan baru di sisi selatan bisa diseberangi seperti selokan utara, dengan jembatan kecil di depan lapangan, sosialisasi, dan halaman warga, serta plat beton selebar halaman di depan posko KKN.

### Diubah
- Di dalam game: sekretaris KKN kini bernama Nova. Ia tidak berkerudung, rambutnya diikat ke belakang dan dijepit jedai. Obrolan dan potretnya ikut disesuaikan.
- Di dalam game: masjid digeser ke barat sehingga berdiri tepat di seberang jalan dari posko KKN. Pak Salim, Pak Kadir, Mas Yusuf, jalur Dimas, jembatan selokan utara, dan titik foto masjid untuk misi Aan ikut pindah. Petunjuk misi Pak Salim kini menyebut masjid di seberang posko KKN.
- Di dalam game: Mbah Sumi dan tumpukan daunnya mundur sedikit dari tepi jalan supaya tidak berdiri di atas selokan baru.

## [0.26.0] - 2026-12-14
### Ditambahkan
- Di dalam game: posko KKN ITERA di seberang masjid, menghadap jalan. Rumahnya dua lantai bertembok semen dicat biru, dengan balkon di lantai dua, spanduk "Posko KKN ITERA" di pagar balkon, dan empat pilar merah dari tanah sampai atap. Di teras ada meja dengan laptop dan logbook, di halaman ada tong pilah sampah tiga warna dan dua motor anak KKN.
- Di dalam game: warga baru di posko. Dewi, sekretaris KKN, menulis logbook di meja teras; Bayu, sie perlengkapan KKN, menata tong pilah sampah; seorang mahasiswi KKN bersandar di pagar balkon. Mereka punya obrolan sendiri, termasuk dengan Aan.
- Di peta besar: label Posko KKN.
- Di README: penjelasan isian cuplikan video dan angka sorotan pada band Main Jelajah Desa di beranda, serta penjaga layar muat `game/jaga.js`.

### Diubah
- Di dalam game: Aan pindah dari samping sosialisasi ke halaman posko KKN dan kini memotret posko serta teman-temannya. Petunjuk misi, obrolan Cecep, dan obrolan Aan ikut disesuaikan.
- Di dalam game: kalau posko menutupi tokoh dari kamera, lantai dua, balkon, dan atapnya memudar (lantai bawah juga, kalau ikut menutupi), jadi kamera tidak perlu maju ke bawah balkon.
- Di dalam game: jalur Dimas digeser supaya tidak lewat tepat di depan Pak Salim, sehingga Pak Salim mudah diajak ngobrol.

### Diperbaiki
- Di dalam game: pohon yang tumbuh di atas jalan di ujung barat desa dihapus.
- Di dalam game: kamera yang terhalang tidak lagi naik menembus penghalang di atasnya.
- Di dalam game: panggilan Pak Kades kini menyebut kantor desa, bukan balai.

## [0.25.0] - 2026-12-13
### Ditambahkan
- Di dalam game: SMP di sisi utara jalan desa, sebelum Kopdes dan kantor desa, lengkap dengan halaman upacara, tiang bendera, dan papan nama "SMP NEGERI" di tepi jalan.
- Di dalam game: simpang jalan di samping kantor desa. Satu jalan bercabang ke utara, dan jalan rabat ke selatan menuju lapangan bola di seberang kantor desa. Lapangan bola punya garis kapur, dua gawang berjaring, dan bola.
- Di peta besar: label SMP dan Lapangan bola.

### Diubah
- Di dalam game: tata letak desa disesuaikan dengan peta Google Maps yang dikirim tim. Jalan desa yang aslinya membujur utara ke selatan tetap dibuat membentang barat ke timur, jadi sebelah utara toko di peta asli menjadi sebelah barat warung di game.
- Di dalam game: masjid dipindah ke sebelah barat warung, di sisi jalan yang sama, dengan serambi menghadap timur, menara, dan jalan setapak ke jalan desa. Pak Kadir, Mas Yusuf, dan Dimas ikut pindah ke dekat masjid, dan titik foto masjid untuk misi Aan digeser supaya masjid dan menaranya terlihat utuh.
- Di dalam game: dapur KWT Bu Siti pindah ke sebelah timur warung untuk memberi tempat bagi masjid.
- Di dalam game: Balai Desa kini bernama Kantor Desa, dengan papan nama baru. Letaknya tetap di ujung timur jalan, sesudah SMP. Petunjuk misi dan obrolan warga ikut disesuaikan.
- Selokan, jembatan kecil, pohon, dan semak di sekitar bangunan yang pindah ditata ulang supaya jalan masuknya tidak terhalang.

### Dihapus
- Di dalam game: dua rumah warga yang tertimpa SMP dan lapangan bola.

## [0.24.1] - 2026-12-13
### Ditambahkan
- Di halaman game: catatan perangkat yang disarankan, yaitu iPhone XR atau yang lebih baru, atau HP Android dengan RAM 3 GB ke atas, memakai Safari atau Chrome versi terbaru.
- Di halaman game: penjaga layar muat (`game/jaga.js`), ditulis dengan JavaScript lama supaya tetap jalan di browser yang tidak sanggup menjalankan game. Browser yang terlalu lama langsung diberi pesan untuk memperbarui sistem HP. Kalau skrip game gagal dimuat atau error, layar muat menampilkan "Game gagal dimuat" dengan keterangan teknis dan tombol Muat ulang. Kalau tab sebelumnya mogok, misalnya karena memori HP habis, muncul saran menutup aplikasi lain. Kalau 25 detik masih memuat, muncul catatan bahwa HP mungkin terlalu berat.

### Diperbaiki
- Di halaman game: layar muat tidak lagi diam selamanya di "Mengunduh mesin 3D" saat skrip game tidak bisa jalan, seperti yang dilaporkan dari iPhone 7.
- Di dalam game: menu, kotak obrolan, dan tombol tidak lagi berantakan di Safari lama (iOS 15 ke bawah, misalnya iPhone 7). Safari itu belum mengenal satuan ukuran cqw, jadi CSS game kini disalin dengan cadangan yang menghitung ukurannya dari lebar layar game. Browser baru tidak terpengaruh.
- Di halaman game: pesan di layar muat bisa digulir kalau lebih tinggi dari layar game di HP tegak.

## [0.24.0] - 2026-12-12
### Ditambahkan
- Di dalam game: Aan, kadiv PDD KKN ITERA, berdiri di samping sosialisasi KKN dengan rompi KKN, topi hitam, dan kamera. Sesekali ia memotret kerumunan, lengkap dengan kilat lampu.
- Di dalam game: tiga misi foto, sehingga misi berantai kini enam belas. Cecep meminta pemain membantu Aan. Aan meminjamkan kamera dan meminta lima foto untuk publikasi Aksara Peduli: kolam bioflok, kandang maggot, panel surya, masjid, dan lapangan layangan. Tiap sudut ditandai ikon kamera di dunia, peta besar, dan minimap. Di tanda kamera, kamera pindah ke mata tokoh, bingkai fokus mengecil, lalu pemain menjepret dengan F, spasi, atau ketuk layar. Hasilnya muncul sebagai foto polaroid, dan setelah lima foto terkumpul Aan membuka album dokumentasi berisi kelimanya. Foto disimpan kecil di browser pemain saja.
- Di beranda: band Main Jelajah Desa kini memutar cuplikan permainan (WebM 0,9 MB dengan cadangan MP4), memuat tiga angka sorotan (16 misi, 2 minigame, 7 tokoh), dan tombol Main sekarang yang besar berwarna Pucuk. Cuplikan baru dimuat dan diputar saat terlihat di layar, berhenti saat digulir lewat, bisa dijeda dengan tombol bulat di pojok, dan tidak berputar sendiri kalau perangkat meminta gerak dikurangi.

### Diubah
- Di dalam game: misi Cecep kini lewat Aan dulu, baru ke Mbah Sumi dan Pak Salim. Progres lama yang sudah melewati misi Cecep otomatis digeser supaya tidak meloncat ke misi yang salah.
- Di beranda: band Main Jelajah Desa diperbesar. Judulnya kini selebar layar, cuplikan mengisi sebagian besar lebar halaman, dan di HP cuplikan tampil penuh dari tepi ke tepi.

## [0.23.0] - 2026-12-11
### Ditambahkan
- Di dalam game: Cecep, ketua KKN ITERA, memimpin sosialisasi di seberang jalan. Ia memakai rompi KKN coklat, kacamata, dan poni ke depan, dan tampil juga di potret obrolan.
- Di dalam game: tiga misi baru dari Cecep, sehingga misi berantai kini tiga belas. Setelah lele terjual, Bang Agung mengabarkan bahwa Cecep menunggu di sosialisasi. Cecep meminta pemain mengecek kompos Mbah Sumi di halaman sebelah, lalu mengajak Pak Salim di masjid memilah sisa makanan untuk kandang maggot, baru kemudian lapor ke Bang Agung.

### Diubah
- Di dalam game: spanduk dan kerumunan sosialisasi KKN kini menghadap jalan desa, jadi spanduknya terbaca dari jalan. Saat ngobrol dengan Cecep, kamera menyorot dari sisi jalan supaya pemain dan Cecep sama-sama terlihat.
- Di dalam game: kalau ada warga lain yang sama dekat, misalnya warga yang sedang lewat, orang yang dituju misi didahulukan saat menekan F atau Aksi.
- Di dalam game: tombol Perkecil di layar penuh HP pindah ke menu jeda. Menekannya keluar dari layar penuh dan langsung lanjut jalan.

### Diperbaiki
- Di dalam game: layar penuh di HP kini benar-benar penuh. Sebelumnya layar game dikunci 16:9, jadi ponsel mendatar menyisakan pita hitam lebar di kiri dan kanan serta bilah bawah. Kini di layar sentuh dan layar pendek, layar game mengisi seluruh layar sampai rasio 2,4:1, tanpa bingkai dan bilah bawah, dan menghormati area aman poni ponsel.
- Di halaman game: saat ponsel mendatar dan tidak dalam layar penuh, layar game tidak lagi mengecil sampai selebar ibu jari.

## [0.22.0] - 2026-12-11
### Ditambahkan
- Di dalam game: sepuluh misi berantai. Bang Agung, Menteri Sosial Masyarakat KM-ITERA, berdiri di depan gubuk dekat titik awal dan memberi arahan: sowan ke Pak Kades di balai desa, lalu Pak Kades meminta tolong membantu Lek Dodo yang memancing di tepi kolam bioflok. Setelah panen lele bersama Lek Dodo, misi mengikuti putaran zero waste sampai penjualan: pilah sampah bersama Mbak Rina, cek air kolam bersama Mang Udin, ikuti airnya ke rak hidroponik Pak Haris, tanya Pak Joko soal listrik surya, mampir ke dapur KWT Bu Siti, jual lele di lapak desa atau Kopdes, lalu lapor ke Bang Agung. Warga yang dituju punya obrolan khusus yang menyambung ke tujuan berikutnya.
- Di dalam game: catatan misi di pojok kiri atas (nomor misi, tujuan, dan jarak), pemberitahuan Misi selesai dan Misi baru di tengah atas dengan jingle pendek, tanda seru di atas kepala orang yang dituju, lencana tanda seru di minimap, serta lingkaran tujuan dan keterangan misi di peta besar. Progres misi tersimpan di browser, dan menu jeda memuat Ulang misi setelah semua selesai.
- Di dalam game: tokoh baru Bang Agung dengan jas almamater dan papan catatan, serta Lek Dodo yang duduk di ember terbalik dengan joran, pelampung yang bergoyang di air kolam, dan ember berisi lele.

### Diubah
- Di dalam game: tombol aksi (F, atau Aksi di layar sentuh) tidak lagi di tengah atas layar. Kotak kecil berisi nama, tombol, dan aksinya (Ngobrol, Elus, Baca) kini muncul di atas kepala warga, kucing, atau papan mading yang didekati, seperti game pada umumnya, dan turun ke tengah bawah kalau titik itu di luar layar.
- Di dalam game: warga di balai desa kini Pak Kades, kepala desa. Warga di kerumunan sosialisasi KKN diberi rupa lain supaya tidak kembar dengan Pak Kades.

## [0.21.0] - 2026-12-11
### Ditambahkan
- Di dalam game: lapangan desa di seberang jalan (pos 12). Bimo, Lala, dan Tio main layangan: layangan wajik berekor pita melayang dan bergoyang di atas lapangan, benangnya melengkung dari tangan, dan mereka saling bersahutan. Bimo bisa diajak ngobrol soal layangan dari bambu sisa pagar dan koran bekas serta benang yang digulung lagi supaya tidak melilit burung; saat ngobrol, kamera menengadah ke layangan. Lapangan punya gawang bambu dan pagar bambu rendah di kaki bukit, jadi batasnya terlihat.
- Di dalam game: rombongan anak SD berseragam putih merah bersepeda pulang sekolah. Muncul acak dari salah satu ujung jalan, berdua-dua di tepi kiri jalan, menyapa kalau lewat dekat, dan berhenti sambil membunyikan bel kalau tokoh menghalangi. Mobil dan motor menyalip agak ke tengah, atau ikut pelan di belakang kalau lajur lawan ramai.
- Di dalam game: Mbah Sumi menyapu daun kering di halaman rumah seberang jalan dan mengomposnya di keranjang bambu, bukan membakarnya. Ia juga mengobrol dengan mahasiswa KKN di sebelahnya.

### Diubah
- Di dalam game: sosialisasi KKN ITERA pindah ke seberang jalan, di depan pertigaan jalan rabat menuju masjid, supaya interaksi tersebar ke sisi selatan jalan. Wilayah area program tidak berubah.
- Di dalam game: seberang jalan di sekitar lapangan kini datar dan bisa didatangi lebih jauh ke selatan. Penanda lokasi menampilkan Seberang jalan, dan peta desa diperluas sampai lapangan.

## [0.20.0] - 2026-12-11
### Ditambahkan
- Di dalam game: mading desa di sebelah barat kandang maggot, papan kayu beratap yang ditempeli poster Pilah Sampah bergambar. Dekati lalu tekan F atau Aksi, atau ketuk papannya: tokoh menepi ke samping, kamera meluncur ke depan papan, lalu poster terbuka sebagai kartu tutorial bergaya kertas tempel dengan infografis tiga wadah, contoh sampahnya, dan cara main. Tekan F, Esc, atau Tutup untuk kembali jalan. Gambar di poster dirender dari model 3D yang sama dengan di meja pilah, jadi pemain bisa belajar memilah sebelum ngobrol dengan Mbak Rina.

## [0.19.1] - 2026-12-11
### Diubah
- Di dalam game: tabel Pilah Sampah di kartu pembuka diganti infografis bergambar. Tiap kolom menampilkan gambar wadahnya (peti maggot, tong bank sampah, tong residu), nama dan keterangan singkatnya, lalu empat contoh sampah lengkap dengan gambarnya. Gambar dirender sekali dari model 3D yang sama dengan di meja, jadi bentuk dan warnanya cocok dengan yang dimainkan. Di layar pendek, misalnya ponsel mendatar, ukurannya dikecilkan otomatis supaya muat tanpa digulir, dan judul di belakang kartu disembunyikan agar tidak bertumpuk.

## [0.19.0] - 2026-12-11
### Ditambahkan
- Di dalam game: kartu pembuka Pilah Sampah, yang muncul setelah obrolan dengan warga dan sebelum tombol Mulai, kini berisi tabel ke wadah mana tiap sampah dibuang. Kolomnya Maggot (sisa makanan), Bank sampah (laku dijual), dan Residu (tak bisa didaur), masing-masing dengan empat contoh. Tabel disusun dari daftar sampah di game, jadi selalu sama dengan yang muncul di meja.

### Diperbaiki
- Di dalam game: dinding tak terlihat di tepi selatan jalan desa dihapus. Seberang jalan kini bisa didatangi sampai kaki bukit, dan pohon di sana ikut padat sehingga tidak bisa ditembus.

## [0.18.0] - 2026-12-11
### Ditambahkan
- Section game kecil di Beranda, di antara foto kolam dan Produk hasil desa: pita gelap berisi gambar game, judul "Main Jelajah Desa", satu kalimat ajakan, dan tombol Main sekarang ke halaman game. Isinya diatur dari `game` di `beranda.json`; judul kosong menyembunyikannya.
- Di dalam game: selokan di tepi jalan kini berisi air. Tokoh melangkahi bibir selokan dengan lompatan kecil, kakinya terendam, jalannya melambat, dan tiap langkah di air membuat riak dan bunyi kecipak.

### Diubah
- Di dalam game: atap rumah dan dapur KWT diganti atap limasan yang sejajar dengan dindingnya, cerobong tetap menembus atap. Atap lama tampak miring dan terpelintir dari atas.
- Di dalam game: koordinat pelacak lokasi di belahan utara ditulis LU, bukan LS dengan tanda minus.

### Diperbaiki
- Di dalam game: dinding tak terlihat di sepanjang selokan dihapus, jadi selokan bisa diseberangi di mana saja, bukan hanya di jembatan.
- Intro pelacak lokasi tidak lagi patah. Warna darat dan laut pada bola bumi sempat terbalik lalu berbalik mendadak saat diperbesar, karena benua di sisi belakang bumi ditempel ke tepi bola dan menutupinya; kini pulau dipotong rapi di garis cakrawala. Data peta juga dibuka selagi layar muat, dan pulau di luar layar tidak digambar, sehingga frame pertama dan saat memperbesar ke Lampung tidak tersendat. Bidikan di tengah layar membesar dan mengecil halus.

## [0.17.1] - 2026-12-11
### Diperbaiki
- Di dalam game: balon teks warga yang memulai obrolan kini bertahan sampai lawan bicaranya menjawab, jadi kedua kalimat terbaca bersamaan.

## [0.17.0] - 2026-12-11
### Ditambahkan
- Di dalam game: Oyen, kucing kampung oranye yang berkeliling di jalan setapak dekat titik awal. Kalau didekati ia menoleh; tekan F atau Aksi untuk mengelus, lalu Oyen mendengkur, memejamkan mata, dan muncul hati. Jumlah elusan disimpan bersama progres, dan Oyen tampil sebagai titik oranye di peta mini.
- Di dalam game: warga yang berdekatan saling mengobrol soal program saat pemain lewat, misalnya "Wah, lelenya bagus-bagus ya!" dijawab "Iyaa, kolamnya buatan anak ITERA!", dan sesekali berceletuk sendiri. Balon teks yang muncul bersamaan tidak lagi bertumpuk.
- Catatan bahwa game ini karya ilustrasi dan bentuk desa, bangunan, serta tokohnya tidak sama dengan Desa Tulung Singkip yang asli, di halaman game dan di layar awal game.
- Nomor WhatsApp pesanan bisa diberikan dari luar repo lewat variabel `AKSARA_WA` (secret repo untuk GitHub Pages), jadi nomornya tidak tersimpan di repo publik.

### Diubah
- Tombol Pesan di Belanja kini membuka WhatsApp (`order.via`), bukan DM Instagram. Selama nomornya belum ada, tautan `wa.me/?text=...` membuka WhatsApp dengan pesan yang sudah terisi. Spasi di pesan ditulis `%20`.
- Foto di halaman Tentang tidak lagi tampak seperti kartu di tengah blok warna: di layar lebar foto mengisi separuh band dari atas ke bawah sampai tepi layar, di ponsel foto selebar layar sampai band berikutnya. Potongan foto menjaga sisi kiri tempat watermark, dan keterangan foto menjadi pita gelap di bawahnya.
- Label tokoh di game cukup "Mahasiswi ITERA" untuk kedua tokoh mahasiswi.

### Dihapus
- Jabatan fungsional dan struktural dosen (Lektor, Lektor Kepala, Wakil Rektor Bidang Keuangan dan Umum ITERA) di kartu personalia.

## [0.16.0] - 2026-12-11
### Ditambahkan
- Halaman game Jelajah Desa Tulung Singkip di `/2026/program/jelajah-desa/`. Isinya hanya layar game 3D (judul, ringkasan tombol, layar, dan tiga ikon pengaturan); penjelasan rancangan game tidak ikut di halaman ini.
- Kode game, mesin 3D three.js r128 (lisensi MIT), serta font Press Start 2P dan Pixelify Sans (lisensi OFL) disimpan di `frontend/static/game/`, jadi halaman game tidak memuat apa pun dari luar situs.
- Di dalam game: grup mahasiswa KKN ITERA berompi KKN coklat dan berjas almamater berkerumun di tepi jalan desa di bawah spanduk Aksara Peduli, seperti sosialisasi; Tim KKN bisa diajak ngobrol (pos 11 di peta), dan selokan punya penyeberangan baru di depan mereka.
- Di dalam game: ikon piksel untuk musik, efek suara, dan efek piksel, serta tombol Keluar di menu jeda yang menutup layar penuh dan suara lalu memberi tautan kembali ke beranda.
- Cuplikan game di section Jelajah Desa halaman Program.
- Tes halaman game: layar dan skrip ada, tautan mengikuti base path, dan tidak ada catatan rancangan atau sumber luar.

### Diubah
- Section Jelajah Desa di halaman Program kini punya tombol Main sekarang menggantikan label Segera hadir, dan menu Program mengarah ke halaman game.
- Template dasar punya blok `head` untuk CSS dan skrip khusus satu halaman.

## [0.15.1] - 2026-12-11
### Diperbaiki
- Kartu personalia dalam satu baris kini sejajar: peran (Ketua atau Anggota Pelaksana), jabatan, dan program studi mulai di ketinggian yang sama walaupun nama salah satu dosen atau mahasiswa terlipat menjadi dua baris. Daftar personalia memakai grid dengan subgrid; ketua tetap di tengah barisan tiga dosen, dan di layar kecil tetap punya baris sendiri.

## [0.15.0] - 2026-12-11
### Ditambahkan
- Foto ketiga dosen pelaksana di halaman Personalia, diambil dari situs resmi ITERA dan Program Studi Teknik Elektro ITERA, dipotong menjadi potret lalu disimpan sebagai WebP tanpa metadata.
- Kartu personalia punya baris jabatan (field `position`): Lektor Kepala atau Lektor, ditambah jabatan struktural bila ada, misalnya Wakil Rektor Bidang Keuangan dan Umum ITERA.

### Diubah
- Program studi dosen ditulis lengkap dengan fakultasnya: Teknik Kimia dan Teknik Elektro (Fakultas Teknologi Industri), Perencanaan Wilayah dan Kota (Fakultas Teknologi Infrastruktur dan Kewilayahan).
- Tombol Pesan di halaman Belanja kini selebar kartu produk di semua ukuran layar.
- Fungsi inisial potret dipisah dari daftar fungsi template supaya bisa dites langsung.

## [0.14.0] - 2026-12-11
### Ditambahkan
- Halaman detail Tentang kini terbagi menjadi beberapa band berwarna (putih, hijau, kertas) mengikuti judul bagian, paling banyak empat band per halaman, supaya tidak terasa seperti membaca dokumen. Foto pertama di band tanpa tabel tampil di samping teks dan tetap terlihat saat menggulir.
- Foto baru di Latar belakang, Desa Tulung Singkip, Masyarakat desa, Program 2026, LPPM ITERA, dan Kementerian Sosial Masyarakat KM-ITERA.

### Diubah
- Organisasi pelaksana kini Kementerian Sosial Masyarakat (Sosmas) KM-ITERA. Section KM-ITERA berganti judul menjadi "Kementerian Sosial Masyarakat KM-ITERA" dan menjelaskan kerja Sosmas, peran mahasiswa, serta tautan Instagram Sosmas.
- Institut Teknologi Sumatera dan LPPM ITERA berisi informasi nyata (dasar pendirian, kampus dan fakultas, tugas LPPM, hibah 2025, pendampingan di Tulung Singkip) menggantikan teks lorem ipsum.
- Kartu program "Program KKN lainnya" menjadi "KKN ITERA" dengan skema KKN Tematik dan PPM serta data KKN periode 16.

### Dihapus
- Semua sebutan UKM Ikatan Keluarga Minangkabau (UKM IKM) dari isi website.

## [0.13.2] - 2026-12-11
### Diubah
- Section KM-ITERA kini berjudul "KM-ITERA melalui UKM IKM": program di Desa Tulung Singkip dijalankan Keluarga Mahasiswa ITERA melalui UKM Ikatan Keluarga Minangkabau, tempat 21 mahasiswa pelaksana terdaftar. Isinya menjelaskan peran mahasiswa (persiapan dan sosialisasi, pemasangan sarana, pendampingan mitra, dokumentasi dan laporan) menggantikan teks lorem ipsum.
- Program Aksara Peduli dan Personalia menyebut KM-ITERA dan UKM IKM sebagai organisasi pelaksana.

## [0.13.1] - 2026-12-11
### Diubah
- Isi website mengikuti proposal Aksara Mahasiswa 2026 dan Laporan Kemajuan per 20 November 2026. Latar belakang, Lokasi, Masyarakat desa, Program 2026, Personalia, Mitra desa, kartu program, teks minigame, produk, dan panduan kini memakai data program: KWT 25 anggota dengan FCR sekitar 1,8 menuju 1,2; empat kolam bioflok berdiameter 3 m; auto-feeder bertenaga surya (paten sederhana IDS000007345); hidroponik NFT; PLTS 550 Wp; biopond maggot BSF Karang Taruna dengan target 120 sampai 140 kg per bulan.
- SDGs program menjadi SDG 2, 8, dan 12 sesuai proposal, ditambah keterkaitan dengan Asta Cita.
- Karang Taruna digambarkan sebagai pengelola budidaya maggot, sesuai proposal, bukan lagi kader IoT.
- Program 2026 punya bagian baru: Biopond maggot BSF dan Capaian per 20 November 2026. Tabel indikator memakai target terukur.
- Personalia berisi tiga dosen pelaksana dan 21 mahasiswa (nama dan fakultas saja, tanpa NIM atau kontak).
- Empat berita contoh diganti kegiatan nyata: sosialisasi 31 Oktober 2026, FGD bersama mitra 5 November 2026, progres kolam bioflok, dan progres kandang maggot.
- Panduan: ringkasan tiap dokumen, jawaban FAQ, dan dokumen baru Panduan budidaya maggot BSF.

### Diperbaiki
- Inisial pada foto pengganti tidak lagi memakai gelar depan: "Dr. Eng. Feerzet Achmad" menjadi FA, bukan DE.

## [0.13.0] - 2026-12-11
### Ditambahkan
- Etalase Belanja punya kotak cari (nama, asal, kategori, dan keterangan produk) dan chip Urutkan (unggulan, harga terendah, harga tertinggi, nama A sampai Z) di samping chip kategori, plus jumlah produk yang tampil dan pesan bila tidak ada yang cocok. Pilihan tersimpan di alamat halaman, jadi etalase yang sudah disaring bisa dibagikan. Produk tanpa harga ditaruh paling akhir saat diurutkan menurut harga.
- Blok `link` untuk isi halaman rincian: tombol ke situs luar yang dibuka di tab baru.
- Section Program Aksara Peduli: tombol ke BIMA Kemdiktisaintek dan foto tim di kolam bioflok Tulung Singkip.
- Section Institut Teknologi Sumatera: empat foto kampus ITERA (gerbang dan kawasan kampus dari udara, Gedung Kuliah Umum, gerbang depan), tanpa metadata.
- Ikon cari.

## [0.12.1] - 2026-12-11
### Diperbaiki
- Deretan logo footer di layar menengah (sekitar 900 sampai 1370 px) tidak lagi pecah dengan Bina Desa turun sendirian di kanan. Susunan tiga tingkat yang rata tengah kini dipakai sampai layar cukup lebar untuk satu baris penuh (86em). Di layar di bawah 384 px logo sedikit diperkecil supaya baris kementerian tetap satu baris.

## [0.12.0] - 2026-12-11
### Ditambahkan
- Halaman Belanja (`/2026/belanja/`): etalase lengkap produk desa dengan tombol saring kategori, langkah cara memesan, dan section asal produk. Pengaturannya di file baru `belanja.json`.
- Halaman tiap produk (`/2026/belanja/{slug}/`): galeri foto dengan thumbnail, harga dan satuan, keterangan, data produk, tombol pesan, dan daftar produk lainnya, lengkap dengan data terstruktur Product untuk mesin pencari.
- Field produk baru di `beranda.json`: `slug`, `category`, `description`, `unit`, `status`, dan `facts`.
- Tombol pesan lewat WhatsApp (pesan awal berisi nama produk) atau Instagram, diatur di `belanja.json`. Sementara memakai DM Instagram Bina Desa karena nomor WhatsApp belum ada.
- Menu Belanja di navbar dan footer, serta ikon WhatsApp.
- Dua foto kolam tanpa metadata untuk halaman Belanja.
### Diubah
- Tombol Belanja di kartu produk beranda dan halaman Program kini membuka halaman produknya, bukan tautan kosong. Tombol "Belanja produk desa" di beranda dan "Lihat semua produk" di halaman Program membuka halaman Belanja.
- Navbar memakai lambang Kemendiktisaintek tanpa tulisan sampai lebar 80em, supaya tujuh menu muat di layar 1024 px.

## [0.11.6] - 2026-12-11
### Diubah
- Section Program Aksara Peduli di halaman Tentang kini berisi penjelasan program yang sebenarnya, menggantikan teks lorem ipsum: kepanjangan AKSARA, dua skemanya, fokus Aksara Peduli, cara program berjalan, dan penerapannya di Tulung Singkip. Sumbernya publikasi Kemdiktisaintek dan panduan Program Aksara Mahasiswa 2026.

## [0.11.5] - 2026-12-11
### Diubah
- Personalia: ketua kelompok (field baru `lead` di `tentang.json`) berdiri di tengah barisan tiga orang, atau sendirian di baris pertama untuk kelompok yang lebih besar. Di layar kecil ketua selalu di baris sendiri paling atas.
- Logo footer di layar kecil tersusun bertingkat (field baru `tier` pada `footerLogos`): kementerian, lalu ITERA, lalu KM-ITERA dan Bina Desa. Di layar lebar tetap satu baris.
- Diktisaintek Berdampak kembali memakai logo lebar di layar lebar; lencana bulat hanya di layar kecil (lewat `compact`).
- Menu ponsel memakai teks lebih kecil, dan tombol tutupnya tinggal tanda silang tanpa tulisan "Tutup".
### Diperbaiki
- Kartu produk yang terbuka dan lapisan gelapnya tidak lagi menutupi navbar; kartu kini lewat di bawah navbar seperti isi halaman lain.

## [0.11.4] - 2026-12-11
### Diubah
- Logo Diktisaintek Berdampak di footer memakai versi lencana bulat (logo tersier) dari Pedoman Identitas Visual Diktisaintek Berdampak, menggantikan versi lebar. Deretan logo di layar kecil jadi lebih ringkas.
### Dihapus
- Berkas logo lebar `img/footer/03-diktisaintek-berdampak.webp`.

## [0.11.3] - 2026-12-11
### Diubah
- Sepuluh placeholder halaman kini memakai foto kegiatan asli dari Drive: foto lebar kolam di beranda, hero Program dan Tentang, foto Program KKN, section Desa Tulung Singkip, Masyarakat desa, Program 2026, dan LPPM ITERA, serta foto mitra Kelompok Wanita Tani dan Pemerintah Desa. Foto disimpan di `img/foto/` tanpa metadata lokasi dan tanpa watermark, karena dipakai sebagai latar halaman.

## [0.11.2] - 2026-12-10
### Diubah
- Harga produk tampil langsung di kartu, di bawah nama dan asal produk, bukan lagi di dalam penjelasan yang muncul saat kartu disorot. Berlaku di beranda dan di section Belanja halaman Program.

## [0.11.1] - 2026-12-10
### Diubah
- Menu ponsel lebih bersih: tanpa panah di tautan, dan tombol submenu tinggal tanda panah bawah tanpa lingkaran.
- Latar belakang di beranda memakai teks singkat di layar kecil (field baru `short` di `beranda.json`); layar lebar tetap memakai teks lengkap.
- Hubungi kami di ponsel menjadi daftar rapi: satu baris per organisasi, nama di kiri dan ikon di kanan. Sosmas KM-ITERA kini punya barisnya sendiri.
- Tautan media sosial yang belum diisi (`#`) tidak lagi tampil sebagai ikon mati; organisasi tanpa tautan aktif ikut disembunyikan.
- Logo Kemendiktisaintek di footer kembali bertulisan di layar lebar dan hanya lambangnya di layar kecil (field `compact` pada `footerLogos`).
- Section Belanja di halaman Program memakai kartu produk yang sama dengan beranda, termasuk tombol Belanja selebar kartu dan tombol Kunjungi toko desa di bawah kartu.
- Harga produk pindah ke `beranda.json` dan tampil di kartu saat disorot, di beranda maupun di halaman Program.
### Dihapus
- Daftar produk terpisah di `program.json` (`shop.items`) beserta gaya kartu lamanya.

## [0.11.0] - 2026-12-10
### Ditambahkan
- Foto dokumentasi asli dari Drive di galeri: 14 foto Sosialisasi (31 Oktober 2026), 11 foto Kunjungan LPPM (25 November 2026), dan 20 foto Pemasangan alat (7 November sampai 5 Desember 2026). Semua sudah diberi watermark dan tanpa metadata lokasi.
- Thumbnail 800x450 untuk grid galeri (`image.src`) dan foto utuh untuk lightbox serta etalase beranda (field baru `full` di `dokumentasi.json`).
- Opsi `--thumb` pada alat watermark, dipakai otomatis oleh `make watermark`.
### Diubah
- Lightbox menampilkan foto dengan bentuk aslinya, sehingga foto tegak tampil besar di ponsel.
- Etalase beranda hanya menampilkan foto asli begitu ada kategori yang punya foto; placeholder tidak ikut.
- Foto dokumentasi disimpan dengan sisi terpanjang 1600 px dan kualitas 78 supaya galeri lebih ringan.
- Kategori Peresmian, Monev, dan Pelatihan masih memakai placeholder sampai fotonya tersedia.

## [0.10.3] - 2026-12-10
### Diubah
- Logo Kemendiktisaintek di footer kini lambangnya saja, tanpa tulisan nama kementerian.
- Deretan logo footer di layar kecil rata tengah, sedikit lebih kecil, dan jaraknya lebih rapat.
### Dihapus
- Berkas logo Kemendiktisaintek bertulisan untuk footer yang tidak dipakai lagi.

## [0.10.2] - 2026-12-10
### Dihapus
- Dua screenshot uji di `backend/shots/` yang ikut ter-commit di 0.10.1.

## [0.10.1] - 2026-12-10
### Diubah
- Halaman Personalia rata tengah: judul kelompok, teks kartu, dan baris kartu yang tidak penuh kini berada di tengah.
### Ditambahkan
- Alat watermark membaca foto HEIC dari iPhone bila `pillow-heif` terpasang, dan memberi peringatan bila belum.

## [0.10.0] - 2026-12-10
### Ditambahkan
- Kolom `group` pada data personalia. Halaman Personalia kini memisahkan Dosen dan Mahasiswa ke section masing-masing dengan latar kertas dan putih bergantian, berurutan sesuai kemunculan pertama kelompok di data.
### Diubah
- Keterangan unit dosen contoh tidak lagi berbunyi "Dosen" karena sudah tercakup judul kelompok; diganti nama program studi contoh.

## [0.9.5] - 2026-12-10
### Diubah
- Header tidak lagi mengecil saat footer terlihat, tetapi bergeser ke atas dan tersembunyi sepenuhnya. Header turun kembali saat halaman digulir ke atas, saat menu ponsel atau dropdown terbuka, dan saat elemen di dalamnya mendapat fokus keyboard.

## [0.9.4] - 2026-12-10
### Diubah
- Tautan Instagram di footer kini mengarah ke akun resminya: ITERA (`@iteraofficial`), LPPM ITERA (`@lppm.itera`), KKN ITERA (`@kkn_itera`), KM-ITERA (`@km_itera`), dan Sosmas KM-ITERA (`@sosmaskm.itera`).

## [0.9.3] - 2026-12-10
### Dihapus
- File cache Python `tools/watermark/__pycache__/` yang ikut ter-commit di 0.9.2; folder `__pycache__/` kini diabaikan git.

## [0.9.2] - 2026-12-10
### Ditambahkan
- Pengaturan `layout` di `tools/watermark/watermark.json`: `stack` (satu akun per baris) atau `row` (sebaris).
### Diubah
- Watermark memakai akun asli Bina Desa: Instagram `@aksara.desa_tulungsingkip` dan TikTok `@binadesa.km_itera`, bertumpuk dua baris di kiri bawah. Versi sebaris memakan 71% lebar foto tegak, jadi dipilih bertumpuk untuk semua foto agar seragam.
- Tautan Instagram dan TikTok Bina Desa di footer kini mengarah ke akun tersebut dan terbuka di tab baru.

## [0.9.1] - 2026-12-10
### Diubah
- Watermark: logo ITERA dan Bina Desa kini putih polos tanpa lencana, sedikit lebih besar (5% sisi terpendek foto), dengan bayangan tipis yang sama seperti teks nama akun.

## [0.9.0] - 2026-12-10
### Ditambahkan
- Alat watermark foto dokumentasi (`tools/watermark/`, `make watermark`). Lencana putih berisi logo ITERA dan Bina Desa di kiri atas, ikon Instagram dan TikTok dengan nama akun Bina Desa di kiri bawah. Ukurannya mengikuti sisi terpendek foto, jadi sama di foto mendatar dan tegak. Foto diputar sesuai kamera, dikecilkan ke sisi terpanjang 1920 px, disimpan sebagai WebP, dan metadatanya (termasuk lokasi GPS) dihapus.
- Mode `--overlay` untuk membuat lapisan watermark PNG transparan seukuran video, beserta perintah ffmpeg di README.
- Folder `foto-asli/` diabaikan git, tempat foto asli sebelum diberi watermark.
### Catatan
- Nama akun `@binadesa.tulungsingkip` di `tools/watermark/watermark.json` masih sementara sampai akun resmi Bina Desa diketahui.

## [0.8.0] - 2026-12-10
### Ditambahkan
- Header mengecil saat footer mulai terlihat: tinggi bar turun dari 72 px ke 52 px (64 px ke 48 px di ponsel) dan logo ikut mengecil, dengan transisi halus. Header kembali ke ukuran penuh saat halaman digulir ke atas atau menu ponsel dibuka. Tanpa animasi bila pengguna memilih gerak dikurangi.

## [0.7.2] - 2026-12-10
### Diubah
- Titik penanda foto produk pindah ke tengah bawah foto.
- Tombol Belanja di kartu produk selebar kartu dan sejajar di setiap baris, walau nama sumber produk memakai dua baris.
- Teks kartu produk rata kiri di desktop dan rata tengah di ponsel dan tablet (di bawah 896 px), karena kartunya sempit.
- Tombol "Belanja produk desa" pindah dari samping judul ke bawah daftar produk, berbentuk tombol garis tepi; di ponsel selebar konten.

## [0.7.1] - 2026-12-10
### Ditambahkan
- Tautan Instagram Sosmas KM-ITERA di grup KM-ITERA pada footer (alamat masih `#`).
### Diubah
- Panah sebelumnya dan berikutnya di showcase dokumentasi beranda pindah ke ruang kosong di kiri dan kanan section, di tengah tinggi section, dengan lingkaran tipis. Berlaku di layar mulai 1536 px; di layar lebih kecil panah tetap di samping titik.
### Diperbaiki
- Penulisan "KM ITERA" menjadi "KM-ITERA" di judul halaman Tentang, nama grup media sosial, teks alternatif logo footer, README, dan changelog ini. Alamat halaman `/2026/tentang/km-itera/` tidak berubah.

## [0.7.0] - 2026-12-10
### Ditambahkan
- Sub-halaman di menu ponsel untuk Tentang, Program, dan Dokumentasi. Label membuka halamannya, tombol bulat di kanan membuka daftar sub-halaman. Hanya satu daftar terbuka sekaligus, dan daftar untuk halaman yang sedang dibuka langsung terbuka.
### Diubah
- Logo ITERA di deretan logo footer juga dipotong menjadi pulau Sumatera saja, sama dengan navbar. Logo LPPM, KKN, dan KM-ITERA tidak diubah.
### Diperbaiki
- Memilih kategori dokumentasi dari dropdown atau menu ponsel saat sudah berada di halaman Dokumentasi kini mengganti tab galeri dan menggulir ke galeri. Sebelumnya hanya alamat yang berubah.
- Dropdown dan menu ponsel tertutup setelah sebuah tautan dipilih, termasuk tautan ke bagian di halaman yang sama.
### Dihapus
- Berkas logo ITERA lengkap (`img/logo/itera.webp`, `img/footer/05-itera.webp`) yang tidak dipakai lagi.

## [0.6.0] - 2026-12-10
### Ditambahkan
- Dropdown di navigasi utama untuk Tentang (sepuluh halaman rincian), Program (lima program, Belanja produk desa, Jelajah Desa) dan Dokumentasi (kategori, langsung membuka tab galeri). Terbuka saat kursor di atasnya; untuk keyboard dan layar sentuh ada tombol panah di samping label. Esc dan klik di luar menutupnya. Di atas hero, header berubah putih selama dropdown terbuka. Isinya dibuat otomatis dari data konten.
### Diubah
- Logo ITERA di navbar dipotong menjadi pulau Sumatera saja, tanpa tulisan ITERA (`img/logo/itera-pulau.webp`). Logo lengkap tetap dipakai di deretan logo footer.
- Bagian media sosial di footer berjudul "Hubungi kami", tanpa garis pembatas di atasnya dan lebih dekat ke kolom navigasi. Judul, nama organisasi, dan ikon rata tengah; di ponsel organisasi tersusun satu kolom.

## [0.5.0] - 2026-12-10
### Ditambahkan
- Popup produk hasil desa di beranda. Saat kartu disorot (atau difokus dengan keyboard, atau fotonya diketuk di ponsel), kartu terangkat di tempatnya, latar halaman menggelap, penjelasan singkat produk muncul di bawah foto, dan foto produk berganti otomatis tiap 1,6 detik dengan titik penanda. Kartu lain tidak bergeser. Tutup dengan menggeser kursor keluar, Esc, atau mengetuk latar gelap. Foto tidak berputar jika pengguna memilih kurangi gerakan.
- Data produk punya `summary` (penjelasan singkat) dan `images` (foto tambahan). Data contoh berisi tiga foto per produk.
- Ikon email di setiap organisasi pada media sosial footer (alamat masih `#`).
### Diubah
- Media sosial di footer pindah ke baris tersendiri di bawah kolom navigasi: organisasi berjajar horizontal, ikon di bawah nama. Di ponsel tiap organisasi tetap satu baris (nama lalu ikon).
- Kolom Tentang di footer dibagi dua kolom di layar lebar sehingga ruang bekas media sosial terisi.

## [0.4.0] - 2026-12-10
### Ditambahkan
- Halaman Dokumentasi bergaya galeri PIONIR UGM: satu panel berbingkai berisi tab kategori, grid foto 16:9 tiga kolom (satu kolom di ponsel), dan nomor halaman di kanan bawah. Setiap halaman berisi sembilan item.
- Tombol panah kecil di pojok kanan bawah setiap foto.
- Pratinjau layar penuh (lightbox) saat foto diklik: nomor urut, kategori, judul, tanggal, panah sebelumnya dan berikutnya, tombol tutup, serta tombol "Tonton video" bila item video punya tautan. Bisa dioperasikan dengan tombol panah kiri, kanan, dan Esc.
- Alamat bisa menunjuk kategori (`#pelatihan`) atau satu item (`#pelatihan-12`); halaman galeri ikut menyesuaikan.
- Data contoh dokumentasi diperbanyak menjadi 75 item agar nomor halaman terlihat, dengan tanggal per kegiatan.
### Diubah
- Showcase dokumentasi di beranda mengambil item bergiliran dari setiap kategori, bukan sepuluh item pertama.
- Tanpa JavaScript, semua kategori tetap tampil berurutan lengkap dengan judulnya.
### Diperbaiki
- Tanggal entri 0.2.0 sampai 0.3.0 di changelog ini (sebelumnya tertulis 2026-12-11).
### Dihapus
- Chip filter dan daftar per kategori yang lama di halaman Dokumentasi.

## [0.3.0] - 2026-12-10
### Ditambahkan
- Navigasi seluruh situs di footer: kolom Jelajahi (enam halaman utama) dan kolom Tentang (sepuluh halaman rincian).
### Diubah
- Media sosial di footer hanya berupa ikon, satu baris per organisasi. Setiap ikon punya label untuk pembaca layar dan tooltip.
- Label tautan situs web di data media sosial menjadi "Laman".
- Di ponsel, kolom Jelajahi dan Tentang tampil berdampingan.

## [0.2.1] - 2026-12-10
### Ditambahkan
- Panah sebelumnya dan berikutnya di showcase dokumentasi beranda; berputar dari foto terakhir ke pertama dan sebaliknya.
### Diubah
- Titik indikator showcase dokumentasi berada di tengah, diapit kedua panah.
- "Lihat semua dokumentasi" menjadi tautan teks tanpa garis tepi.
### Dihapus
- Tombol jeda dan putar di showcase dokumentasi. Rotasi otomatis tetap berhenti saat kursor atau fokus ada di section.

## [0.2.0] - 2026-12-10
### Ditambahkan
- Dokumentasi di beranda jadi seperti layar pemilihan karakter: foto terpilih menjadi latar section, daftar thumbnail untuk memilih, titik sebagai indikator, berganti otomatis tiap 5 detik dengan tombol jeda. Berhenti saat disentuh kursor atau fokus, dan tidak berputar jika pengguna memilih kurangi gerakan.
- Tombol Belanja di setiap produk hasil desa di beranda.
- Kolom media sosial KM-ITERA di footer, paling kanan.
### Diubah
- Footer dibuka dengan garis hijau dan pita logo berwarna kertas supaya tidak menyatu dengan section terakhir halaman.
- Section Jelajah Desa di halaman Program berlatar putih.
- Footer memakai 3 kolom di layar sedang dan 6 kolom di layar lebar.
### Dihapus
- Garis pemisah antarlogo di navbar.
- Scrollbar dan tombol panah di galeri dokumentasi beranda.

## [0.1.0] - 2026-12-10
### Ditambahkan
- Website Aksara Peduli Kemdiktisaintek ITERA 2026: Beranda, Tentang (dengan 10 halaman rincian), Program, Panduan & FAQ, Berita, dan Dokumentasi.
- Backend Go: render di server, API JSON, sitemap, robots.txt, dan JSON-LD (Organization, BreadcrumbList, FAQPage, NewsArticle).
- Ekspor statis dan workflow GitHub Pages; berita dari Google News diambil saat build dan diperbarui tiap hari.
- Navbar dua gaya: putih di atas hero, warna asli setelah digulir. Versi putih logo Kemdiktisaintek dibuat khusus agar lambangnya tetap terbaca.
- Konten latar belakang dan Program 2026 dari proposal, dengan lokasi Desa Tulung Singkip; bagian lain berisi lorem ipsum.
- Video profil, foto, dan dokumen masih placeholder.
