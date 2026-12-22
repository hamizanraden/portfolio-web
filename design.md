# RADEN.DEV — Panduan desain

Portofolio Raden Hamizan Rizky Kusuma membuka **About** sebagai tampilan awal. About dan Skills bergantian setiap 12 detik. Daftar karya tersedia melalui tombol My Project di beranda. Nama dan foto menjadi fokus. Susun nama dalam dua baris seimbang dengan Raden Hamizan di atas dan Rizky Kusuma di bawah. Aksen burgundy menandai mode aktif.

## Tata letak bagian 01 — Beranda

Header dan konten Beranda mengikuti lebar Profil melalui `--profile-width` di `src/styles/global.css`. Latar Beranda tetap memenuhi layar. Proyek, Perjalanan, Prestasi, dan Kontak mempertahankan batas lebar masing-masing.

- **Desktop mulai 961 px** — Gunakan lebar 86% hingga 1220 px dengan margin seimbang. Kolom kiri 44% memuat identitas, deskripsi, tombol detail dan kontak. Sisakan jarak 4% sebelum area foto dan orbit selebar 52%.
- **HP dan tablet** — Susun informasi, tombol aksi, lalu foto. Pertahankan urutan fokus yang sama. Beri ruang teks yang cukup agar perpindahan mode tidak menggeser tombol atau foto.
Header tetap di atas dan mengecil saat digulir. Logo RADEN.DEV di kiri, navigasi enam bagian di tengah, jam WIB, EN / ID dan tema di kanan. Sembunyikan jam pada lebar hingga 540 px dan 961–1350 px. Indikator burgundy mengikuti bagian aktif di Orbit Rail. Tautan Proyek menuju folder dengan animasi gulir yang sama seperti tombol My Project.

Pada lebar hingga 960 px, tampilkan menu tarik turun yang dapat ditutup lewat Escape, klik di luar, atau pemilihan tautan. Bahasa dan tema tetap terlihat. Hormati preferensi gerakan terbatas.
- **Bahasa** — Mulai dengan bahasa Inggris dan tema gelap setiap halaman dimuat. Pergantian bahasa mempertahankan tema dan karakter aktif. Nama proyek dan institusi tetap dalam bahasa aslinya. Simpan terjemahan di `src/content/data.ts`.
- **Foto** — Pertahankan warna alami wajah dan tangan. Redam sorotan di rambut About. Untuk Skills, pasangkan varian responsif dari JPG asli dengan masker SVG yang mengikuti siluet foto dan sesuaikan kontras seragam lewat CSS. Bandingkan keduanya di tema gelap dan terang. Halo tipis membingkai kepala. Kartu melintasi area badan.
- **Konten** — Simpan rincian di dialog. Tampilkan About dan Skills. Orbit About menampilkan empat minat Raden yaitu pengembangan web full-stack, mobile, AI, dan UI/UX. Navigasi orbit cukup melalui kartu dan keyboard.

## Warna

Gunakan token `--deep` untuk keenam ikon Skills agar warnanya mengikuti tema seperti ikon About.

| Peran | Gelap | Terang |
| --- | --- | --- |
| Latar | `#09090B` | `#FAFAFA` |
| Permukaan | `#141416` | `#FFFFFF` |
| Garis | `#29292E` | `#E4E4E7` |
| Teks utama | `#F4F4F5` | `#101214` |
| Teks pendukung | `#A1A1AA` | `#60656B` |
| Aksen burgundy | `#9F4657` | `#994252` |
| Label, tautan, fokus | `#CC8491` | `#813746` |

Gunakan burgundy pada bidang kecil dan garis pilihan. Pertahankan abu-abu untuk label sekunder dan pilihan bahasa. Aksen burgundy lembut muncul di halo, gelombang, serta latar foto. Gunakan dusty rose pada ikon orbit, detail logo, tautan, dan fokus. Sertakan garis tepi dan status `aria-pressed` agar pilihan tetap jelas tanpa mengandalkan warna.

## Tipografi

| Elemen | Font lokal | Bobot | Ukuran acuan desktop |
| --- | --- | --- | --- |
| Nama | Space Grotesk | 700 | 72 px |
| Judul dan subjudul | Space Grotesk | 600 | 24 px |
| Deskripsi | Inter | 400 | 16 px, tinggi baris 1,55 |
| Menu dan tombol | Inter | 600 | 15–16 px |
| Nomor, jam, label | JetBrains Mono | 500 | 11–12 px |

Gunakan ukuran responsif untuk nama dan tombol. Muat berkas WOFF2 Latin dari paket Fontsource lokal. Ikon Lucide mengikuti warna teks, dengan garis sekitar 1,8 px. Sudut tombol 12 px dan panel dialog 20 px.

## Gerakan dan interaksi

Orbit Rail berada di tengah sisi kanan layar dan menggantikan scrollbar standar. Enam titik menaut ke Beranda, Profil, Proyek, Perjalanan, Prestasi, dan Kontak. Pertahankan penanda Proyek selama animasi folder berlangsung. Garis burgundy mengikuti guliran dan cincin menandai bagian aktif. Tampilkan label sesuai bahasa saat hover atau fokus keyboard. Pertahankan guliran bawaan browser dan hormati pengaturan gerakan terbatas.

Gunakan kursor Pixel pada perangkat dengan penunjuk presisi dan dukungan hover. Panah berubah menjadi tangan pada tautan, tombol, kartu orbit, dan gantungan. Saat ditekan, ikon mengecil dengan titik klik tetap di ujungnya. Pertahankan aksen burgundy dan garis tepi kontras di kedua tema. Gunakan kursor sistem pada mode warna paksa.

Untuk melihat ulang intro selama pengembangan, buka `/?intro=1`.

Intro tampil sekali per sesi tab. Garis orbit abu-abu terbentuk di sekeliling logo RADEN.DEV selama 820 ms. Pada 920 ms, intro mulai memudar ke beranda selama 260 ms. Foto dimuat sejak awal. Tombol Skip intro, Enter, dan Escape melewati animasi. Tautan langsung ke bagian tertentu serta pengaturan gerakan terbatas membuka konten langsung.

| Pemicu | Respons | Durasi |
| --- | --- | --- |
| Halaman dibuka | Nama muncul dari blur ringan, foto masuk dengan zoom halus | 700–800 ms |
| Berganti karakter | Judul dan deskripsi masuk dengan pergeseran pendek | 400–450 ms |
| Hover dan tekan | Tombol terangkat sedikit lalu mengecil saat ditekan | 150–200 ms |
| Buka detail | Panel muncul dengan perubahan skala kecil | 300–350 ms |
| Ganti tema | Warna latar dan teks berubah halus | 300 ms |
| Orbit karakter | Garis putus-putus bergerak searah kartu. Sudut dan arah berubah bertahap saat berganti karakter. | 16 detik per putaran |

Orbit About (+16°) dan Skills (−16°) miring berlawanan. Keduanya berputar berlawanan arah jarum jam. Bagian depan lintasan melintas di atas foto, bagian belakangnya tertutup tubuh.

- Saat kursor menyentuh kartu, perlambat orbit hingga berhenti dan biarkan kartu melayang di tempat dengan amplitudo 4 px untuk kartu aktif dan 1,8 px untuk lainnya. Lanjutkan putaran perlahan saat kursor keluar. Jeda saat kartu menerima fokus keyboard atau tab tersembunyi. Hormati `prefers-reduced-motion` dengan tampilan statis tanpa blur atau gerak otomatis.
- Ganti teks, foto, dan orbit bersama tanpa menu pemilihan atau pintasan panah. Tombol di samping label mode menjeda dan melanjutkan urutan. Tunda pergantian saat dialog terbuka, tab tersembunyi, beranda di luar layar, atau tombol aksi dan aset orbit sedang disorot dengan mouse atau keyboard.
- Dialog menahan fokus selama terbuka. Escape menutupnya dan mengembalikan fokus.
- Tampilkan konten segera. Hindari layar pemuatan buatan, suara otomatis, dan efek yang menutupi wajah atau teks.

## Implementasi

React dan TypeScript di Vite. Tailwind menangani utilitas tata letak dan fokus. CSS mengatur tema, foto, dan orbit. Motion menangani transisi. Gunakan komponen lokal Blur Text dari React Bits untuk nama serta Dialog shadcn/ui berbasis Radix untuk detail. Simpan data di `src/content/data.ts`.

Gunakan `npm ci` untuk instalasi dari lockfile, `npm run dev` untuk pengembangan, `npm run check` untuk pemeriksaan tipe, dan `npm run build` untuk produksi. Hasil build ada di `dist/`.

## Pemeriksaan sebelum rilis

Uji lebar 320, 390, 1024, dan 1366 px dalam kedua tema. Periksa teks panjang, orbit, fokus keyboard, dialog, gerakan terbatas, dan pemuatan font lokal. Konfirmasi biodata, tautan, alamat email, serta isi proyek sebelum publikasi.

## Bagian 02 — Profil

Profil berada di bawah beranda dalam satu halaman. Gelombang, partikel, dan gradasi abu-abu arang menghubungkan kedua bagian. Tautan Profil di header menggulir ke `#profile`. Pertahankan posisi baca saat dialog dibuka dan ditutup.

### Tata letak responsif

Beranda dan profil memiliki titik peralihan berbeda karena kebutuhan ruang orbit dan gantungan berbeda. Gunakan lebar viewport dalam piksel CSS.

| Lebar | Susunan profil | Ukuran dan jarak |
| --- | --- | --- |
| Hingga 759 px | Gantungan, petunjuk tarik, lalu teks profil | Konten 90% hingga 610 px. Lebar gantungan mengambil nilai terkecil dari 90% kolom, 390 px, dan 52svh. Jarak antarkelompok 24–32 px. |
| 760–960 px | Gantungan di kiri, teks di kanan | Konten 92% layar. Kolom kiri 39%, jarak 7%, sisanya untuk teks. Beranda masih satu kolom. |
| Mulai 961 px | Dua kolom | Konten 86% hingga 1220 px. Kolom kiri 39%, jarak 8%, sisanya untuk teks. |

Pada layar mendatar setinggi maksimal 540 px, batasi lebar gantungan hingga 68svh dan 330 px agar pengait dan petunjuk terlihat bersamaan. Dalam dua kolom, pertahankan gantungan 24 px dari atas selama teks di sebelahnya digulir.

### Gantungan interaktif

- Mulai gemerincing Web Audio saat ayunan pertama terlihat, termasuk saat menggulir. Jika browser memblokir audio, lanjutkan saat interaksi yang diizinkan tanpa memutar ulang ayunan lama. Sesuaikan volume dengan kecepatan gerak. Tombol speaker mengatur suara tanpa menghentikan ayunan.

- Gunakan pengait metalik dengan ikon terminal, monogram RH bermotif orbit, pita RADEN.DEV burgundy, kartu foto gelap, dan simbol kode dengan aksen dusty rose. Saat diam, wajah di kartu harus terlihat jelas. Gunakan `viewBox` SVG agar proporsi tetap sama.
- Saat gantungan terlihat, guliran memberi dorongan pada pengait dan setiap ornamen. Balik arah dorongan saat arah guliran berubah dan biarkan ayunan mereda setelah guliran berhenti. Abaikan dorongan gulir selama pengguna menarik gantungan atau saat `prefers-reduced-motion` aktif.
- Tarik pengait untuk menggerakkan seluruh rangkaian. Tarik ornamen untuk mengayunkannya sendiri. Saat dilepas, biarkan ayunan mereda. Area kosong di sekitar gantungan tetap bisa digulir dengan jari.
- Tab memindahkan fokus. Panah kiri dan kanan mengayunkan bagian terpilih. Enter dan Spasi memberi dorongan. Saat `prefers-reduced-motion` aktif, lewati ayunan pembuka dan percepat peredaman.
- Atur bentuk di `src/features/profile/Keychain.tsx`, tata letak di `src/features/profile/profile.css`, dan gerak di `src/features/profile/keychainMotion.ts`. Saat mengubah bentuk, sesuaikan panjang dan lebar ornamen dalam satuan SVG. Hitung ulang batas ayunan saat ruang berubah agar ujungnya tidak menimpa teks atau keluar layar.

## Bagian 03 — Proyek

Tombol utama About dan Skills selalu bertuliskan My Project atau Proyek Saya. Keduanya menggulir ke `#project-folder` di akhir animasi Proyek. Tampilkan karya dalam dua kolom mulai 760 px dan satu kolom pada layar lebih kecil.

## Bagian 04 — Experience & Journey

Gunakan lebar Profil. Posisikan judul dan deskripsi di tengah atas, dengan garis linimasa tepat di tengah halaman. Tandai UPI dan SMA dengan lingkaran merah besar dan tempatkan teks pendidikan di kiri garis. Tampilkan HIMARPL dan HIPMI PT UPI Cibiru sebagai dua titik kecil pada garis yang sama di antara dua penanda UPI, yaitu masa sekarang dan awal kuliah pada 2024. Tempatkan nama organisasi, tahun dan jabatan di kanan garis tanpa subjudul terpisah. Garis burgundy mengikuti guliran dan semua entri tetap terbaca saat gerakan terbatas. Gunakan nama asli institusi serta data pengalaman yang sudah dikonfirmasi.

## Bagian 05 — Prestasi & Sertifikasi

Tautkan Awards atau Prestasi ke `#achievements`. Gunakan filter All, Achievements, Professional, Committee, dan Training beserta padanan bahasa Indonesia. Pusatkan judul dan deskripsi di atas galeri perspektif. Gunakan logo penyelenggara, trofi, medali, dan lencana untuk mewakili entri katalog. Beberapa lambang bisa merujuk pada satu penghargaan. Pusatkan filter di atas kisi kartu. Filter menyaring galeri dan katalog sekaligus.

Gunakan pratinjau sertifikat horizontal dengan rasio 1,55 banding 1 seperti pada dialog. Di desktop, susun hingga empat baris berisi empat sertifikat. Perkecil ukuran, jarak, dan opasitas ke arah belakang. Hanya dua baris depan yang melayang. Di ponsel, batasi galeri hingga tiga baris berisi dua sertifikat. Tampilkan pantulan tipis hanya di baris depan. Aktifkan paralaks hanya untuk mouse di layar besar. Mulai animasi masuk saat galeri terlihat dan hentikan gerakan melayang di luar layar atau ketika dialog terbuka. Hormati pengaturan gerakan terbatas.

Lencana Best Staff Komisi di bawah jabatan HIMARPL pada Perjalanan membuka detail yang sama dengan kartu penghargaan. Pertahankan label contoh pada gambar hingga sertifikat asli tersedia. Tandai entri fiktif di daftar dan dialog.

## Bagian 06 — Kontak

Tombol Contact di beranda dan titik terakhir Orbit Rail menuju `#contact` setelah Prestasi & Sertifikasi. Tempatkan lencana terminal berputar di kiri dan judul dua baris dengan ajakan mengirim email di kanan. Gunakan Space Grotesk miring berwarna burgundy untuk baris kedua. Di bawah garis pemisah, pasangkan panel identitas dan navigasi dengan panel sosial dan email. Pada lebar hingga 720 piksel, susun panel secara vertikal dengan kontak lebih dulu. Gunakan teks EN dan ID serta warna tema aktif. Matikan animasi masuk saat pengguna memilih gerakan terbatas.

Tautan `mailto:` dan tombol salin menggunakan alamat yang sama dari `src/content/data.ts`. Tampilkan konfirmasi singkat setelah menyalin. Jika browser menolak akses, seleksi alamat untuk disalin manual. Pertahankan target sentuh 44 piksel dan sembunyikan ikon amplop di bawah 390 piksel. Letakkan ikon GitHub, LinkedIn, dan Instagram di atas email. Saat hover atau fokus keyboard, tampilkan nama platform dan aksen burgundy. Batasi gerakan saat pengguna memilih gerakan terbatas. Letakkan tautan kembali ke atas sejajar dengan lokasi di atas kedua panel.

## Performa

Foto About dan Skills menggunakan AVIF dengan cadangan WebP. Buat varian langsung dari foto asli dengan rasio tetap tanpa retus. Gunakan lebar 400, 640, dan 847 px untuk About serta 480, 800, 1120, dan 1440 px untuk Skills. Samakan imagesrcset dan imagesizes untuk pengembangan di index.html dan ProjectOrbit.tsx. Saat build produksi, prerender.mjs mengganti preload About dengan AVIF 640 px di HTML untuk layar kecil dan menengah. Pertahankan kandidat 847 px untuk layar beresolusi tinggi. Uji permintaan foto pada DPR 1, 2 dan 3 agar hidrasi tidak memicu unduhan ganda. Tampilkan satu lapisan per foto. Muat beranda bersamaan dengan intro dan siapkan Skills tiga detik sebelum pergantian pertama saat beranda terlihat. Pertahankan foto sebelumnya hingga gambar berikutnya tersedia. Gantungan memakai WebP kecil.

 Batasi bingkai Skills sesuai siluet termasuk lengan yang terangkat. Saat menguji LCP di ponsel, tunggu setidaknya 16 detik tanpa interaksi agar pergantian pertama ikut terukur.

Gunakan `npm run build` agar HTML awal berisi beranda lengkap sebelum React aktif. Pertahankan markup awal yang sama untuk hidrasi, termasuk saat pengunjung memilih pengurangan gerakan. Intro dan animasi judul berjalan lewat CSS sambil browser mengunduh JavaScript.

Pisahkan JavaScript Profil sampai Kontak dari beranda. Muat bagian berikutnya saat ada interaksi, tautan langsung, atau bagian Profil mulai terlihat. Sertakan CSS beranda langsung dalam HTML produksi dan pertahankan jalur font relatif ke folder assets. Cache satu tahun hanya untuk aset build di /assets/ yang memakai hash pada nama berkas. Pertahankan ukuran sementara bagian proyek agar posisi gulir stabil. Simpan gaya tombol beranda di CSS awal.

Simpan gambar detail di `public/projects/` dan pratinjau bernama sama di `public/projects/thumbs/`. Gunakan lebar 640 px untuk desktop dan 240 px untuk tiap layar desain ponsel. Muat pratinjau menjelang bagian Proyek sambil mempertahankan ukuran kartu untuk ScrollTrigger.

Pertahankan gantungan pada bidang 500 × 520. Pisahkan pengait dan tiap ornamen ke lapisan SVG sendiri dengan poros di (250, 151). Gerakkan lapisan lewat transformasi CSS dan aktifkan `will-change` hanya selama bergerak. Hentikan simulasi ketika diam atau keluar dari layar.

Pasang kartu saat jarak ke Proyek kurang dari 1000 px. Gunakan thumbnail untuk kartu. Pertahankan tinggi bagian sebelum kontennya dimuat. Hindari memperbarui transformasi kartu yang sudah tersimpan. Gunakan satu AudioContext bersama untuk gantungan dan folder.

Pantau durasi frame melalui callback animasi yang aktif. Saat perangkat kewalahan, kurangi frekuensi pembaruan orbit, ayunan bebas, dan paralaks. Pertahankan respons tarikan langsung dan posisi kartu sesuai progres scroll. Uji scroll maju dan mundur dengan simulasi mobile 390 × 844, DPR 2, CPU 4× lebih lambat, jaringan 4 Mbps dan latensi 100 ms.

Jeda animasi dekoratif dan orbit di luar layar. Gunakan ulang buffer audio untuk efek berulang. Uji build produksi dengan cache kosong, periksa transfer awal dan amati beban browser saat diam di Kontak serta saat menggulir Profil dan Proyek.

## Panduan untuk perubahan berikutnya

1. Mulai dari lebar 320 px. Biarkan teks dan daftar alat membungkus. Sesuaikan ukuran ilustrasi dengan lebar kolom dan tinggi yang tersedia. Hindari tinggi tetap pada blok teks.
2. Periksa 320 × 568, 390 × 844, 667 × 375, 768 × 1024, 844 × 390, 1024 × 768, dan 1366 × 768. Bandingkan juga lebar 759/760 dan 960/961 px sebelum dan sesudah peralihan kolom.
3. Uji bahasa EN dan ID, kedua tema, keyboard, mouse, dan sentuhan. Tarik ornamen terpanjang ke kedua tepi, lepaskan, lalu putar orientasi. Pastikan halaman tidak bergulir horizontal, tombol tetap terbaca, dan pengguna bisa menggulir dari area kosong.
4. Jalankan `npm run build` dan perbarui panduan ini jika titik peralihan, urutan konten, atau cara interaksi berubah.

### Animasi proyek dan cache

Pada layar sentuh yang mendukung ViewTimeline, gunakan progres scroll untuk menggerakkan kartu dan paralaks. Pertahankan lintasan GSAP untuk browser lain dan mode tanpa gerak untuk prefers-reduced-motion. Uji scroll dua arah, halaman folder, perubahan ukuran, dan penutupan dialog.

HTML dapat dipakai ulang selama 60 detik. Foto profil disimpan satu hari, pratinjau proyek satu jam. Ganti nama aset saat perlu memperbaruinya segera. Pisahkan uji kunjungan dengan cache kosong dan kunjungan ulang.
