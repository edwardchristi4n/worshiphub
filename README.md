# WorshipHub

Aplikasi tim musik gereja: daftar lagu, setlist, dan chord sheet. Dibangun dengan Next.js 16, Tailwind CSS 4, dan Supabase.

## Yang sudah ada

1. Login email dan kata sandi lewat Supabase Auth. Semua halaman terkunci untuk yang belum login.
2. **Beranda** (`/`): cari lagu, rak album dengan cover, chord terbaru, lagu baru, dan jelajah per tema.
3. **Daftar Lagu** (`/songs`): pencarian, filter jenis, tema, bahasa, huruf A sampai Z, dan lagu yang sudah ada chord. Admin bisa menambah lagu baru dari sini.
4. **Chord sheet** (`/songs/[id]`): transpose, tombol cepat key pria dan wanita, ukuran teks, tampilan **huruf atau not angka**, catatan teknis, dan daftar album yang memuat lagu itu.
5. **Editor chord** (`/songs/[id]/chord`, admin dan pemusik): tulis ChordPro dengan pratinjau langsung, atau **impor dari not angka**. Chord juga bisa dihapus.
6. **Data lagu** (`/songs/new` dan `/songs/[id]/edit`, khusus admin): tambah dan ubah judul, penyanyi, jenis, bahasa, key, tempo, birama, serta tema. Lagu yang dipakai setlist tidak bisa dihapus.
7. **Album** (`/albums`): daftar album dengan foto cover. Admin bisa menambah, mengubah, menghapus album, mengunggah cover, dan memilih serta mengurutkan lagu di dalamnya.
8. **Setlist** (`/setlists`): daftar setlist per ibadah. WL dan admin membuat setlist, memilih lagu, mengatur urutan, dan menyimpan catatan setlist. Setlist hanya terlihat oleh pembuatnya, anggota yang diundang WL, dan admin (setlist lama tetap terbuka untuk semua anggota terdaftar). Setiap lagu bisa menyimpan **link YouTube** yang diputar langsung di halaman plus catatan **aransemen** (misalnya versi lain yang mau dipakai). Semua anggota yang tergabung bisa mengatur key, catatan, video, dan aransemen per lagu. Perubahan tercatat otomatis di riwayat.
9. **Logo dan PWA**: ikon aplikasi dari logo tim, bisa dipasang ke layar utama HP (manifest), dan bekerja offline untuk halaman yang pernah dibuka plus halaman peringatan offline.
10. Sidebar di desktop, header dan navigasi bawah di HP.

## Menjalankan di laptop

Butuh Node.js versi 20.9 atau lebih baru (`node -v` untuk cek).

```
npm install
copy .env.example .env.local
```

Di Mac atau Linux, ganti `copy` dengan `cp`. Isi `.env.local` dengan Project URL dan **publishable key** dari dashboard Supabase:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxx
```

Lalu jalankan:

```
npm run dev
```

Buka http://localhost:3000 dan masuk dengan akun admin yang sudah dibuat di Supabase.

Untuk mencoba dari HP di jaringan WiFi yang sama, jalankan `npm run dev -- -H 0.0.0.0` lalu buka `http://<IP-laptop>:3000` dari HP.

## Memperbarui dari versi lama

Selalu ekstrak zip ke **folder baru**, salin `.env.local` ke sana, lalu `npm install` dan `npm run dev`. Menimpa folder lama meninggalkan file usang yang bentrok.

Jika muncul error `NEXT_REDIRECT` dari `app\page.tsx` atau `two parallel pages`, berarti file lama masih ada. Hapus file berikut bila ada, lalu jalankan ulang:

```
Remove-Item app\page.tsx, app\songs -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item .next -Recurse -Force
```

Beranda yang benar ada di `app\(app)\page.tsx`, bukan `app\page.tsx`.

Untuk fitur Album, jalankan juga migrasi `20261202000000_albums.sql` di SQL Editor Supabase (lihat README backend). Untuk editor lagu, izin chord pemusik, dan setlist, jalankan juga `20261203000000_chord_pemusik.sql` dan `20261204000000_save_song.sql`. Untuk setlist privat (undangan WL) plus video YouTube dan aransemen per lagu, jalankan `20261208000000_setlist_access.sql`.

## Jika `npm install` gagal di Windows

**`ECONNRESET` atau `network`**: koneksi terputus saat mengunduh paket.

1. Pindah ke jaringan yang lebih stabil. Hotspot HP sering lebih lancar daripada WiFi kampus atau kos.
2. Buat npm lebih sabar terhadap koneksi lambat:

```
npm config set fetch-retries 5
npm config set fetch-retry-mintimeout 20000
npm config set fetch-retry-maxtimeout 120000
```

3. Jika memakai VPN atau proxy, matikan dulu lalu coba lagi.

**`EPERM: operation not permitted, rmdir`**: Windows mengunci file di `node_modules`.

1. Tutup VS Code dan semua terminal yang menjalankan `npm run dev`.
2. Buka PowerShell baru di folder project, lalu hapus sisa instalasi yang gagal:

```
Remove-Item -Recurse -Force node_modules
npm cache verify
npm install
```

3. Jika masih terkunci, tambahkan folder project ke pengecualian Windows Security (Virus and threat protection, Exclusions), atau restart laptop lalu ulangi langkah 2.
4. Hindari menaruh project di folder yang disinkronkan OneDrive.

**`npm warn deprecated eslint`**: hanya peringatan, aman diabaikan.

## Deploy ke Vercel

1. Buat repository baru di GitHub (boleh private), lalu push:

```
git init
git add .
git commit -m "Initial WorshipHub"
git branch -M main
git remote add origin https://github.com/<username>/worshiphub.git
git push -u origin main
```

2. Di vercel.com, pilih **Add New Project**, impor repository tadi.
3. Di bagian **Environment Variables**, isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` dengan nilai yang sama seperti `.env.local`.
4. Klik **Deploy**. Setiap push ke branch main selanjutnya akan otomatis terdeploy.
5. Di dashboard Supabase bagian Authentication, buka pengaturan URL dan isi **Site URL** dengan alamat Vercel kamu (misalnya `https://worshiphub.vercel.app`). Ini dipakai untuk link undangan dan reset kata sandi.

File `.env.local` tidak ikut ter-push karena sudah masuk `.gitignore`.

## Keamanan yang sudah dipasang

1. Aplikasi menolak berjalan jika env belum diisi, atau jika secret key Supabase tidak sengaja dimasukkan ke variabel publishable key.
2. Parameter `next` di halaman login hanya menerima alamat di dalam aplikasi, jadi link login tidak bisa dipakai untuk mengalihkan pengguna ke situs lain.
3. Header keamanan di setiap halaman: larangan ditampilkan di dalam iframe, `nosniff`, kebijakan referrer, HSTS, dan pembatasan kamera, mikrofon, serta lokasi.
4. Pesan error ke pengguna dibuat umum. Detail teknisnya hanya dicatat di log server.
5. Hak akses data dijaga oleh Row Level Security di database, bukan oleh tampilan.

## Menulis chord (format ChordPro)

```
{start_of_intro}
[G] [D/F#] [Em7] [C]
{end_of_intro}

{start_of_verse: Verse 1}
[G]Lirik baris [D/F#]pertama
{end_of_verse}

{start_of_chorus}
[C]Lirik [D]reff
{c: Ulangi 2x}
{end_of_chorus}
```

1. Chord ditulis dalam kurung siku tepat sebelum suku kata.
2. Bagian lagu dibuka dengan `{start_of_...}` dan ditutup dengan `{end_of_...}`: verse, chorus, bridge, intro.
3. `{c: ...}` untuk catatan kecil di dalam lagu.
4. Key penulisan dipilih di editor dan disimpan otomatis sebagai `{key: ...}`. Transpose dihitung dari key ini.

5. Bagian berisi bar chord saja memakai grid. Titik berarti ketukan lanjutan:

```
{start_of_grid: Intro}
| F . . Gm | Am . . Am | Bb | G . C . |
{end_of_grid}
```

### Impor dari not angka

Di editor chord, buka **Impor dari not angka**, tempel teks seperti ini, lalu klik **Ubah jadi chord**:

```
Sgala Puji Syukur
Do = F-G

Intro
|1..2m|3m..3m|4|2.5.|

Bait
|1|3m|4|1.4/1.|
|1|6m|6#|5|
```

1. Baris pertama boleh judul. `Do = F` menentukan key (untuk `F-G`, key pertama dipakai dan teks aslinya disimpan sebagai catatan).
2. Baris tanpa garis tegak menjadi nama bagian. Intro, Bait, Reff, dan Bridge diberi warna sendiri.
3. Angka 1 sampai 7 dengan akhiran `m`, `7`, `sus4`, dan seterusnya. `#` atau `b` menaikkan atau menurunkan setengah nada, jadi `6#` pada Do = F menjadi Eb. Bass ditulis dengan garis miring, misalnya `3/5#` menjadi A/C#.
4. Baris `Do = ...` berikutnya dianggap modulasi untuk bagian sesudahnya.
5. Token yang tidak dikenali dibiarkan apa adanya dan disebutkan di notifikasi. Hasil impor bisa dibatalkan dari notifikasi itu.

Di halaman lagu, tombol **Angka** menampilkan chord apa pun (termasuk yang ditulis dengan huruf) sebagai not angka, lengkap dengan keterangan Do.

Parser dan transpose ditulis sendiri di `lib/chord` (tanpa library tambahan). Library populer `chordsheetjs` sengaja tidak dipakai karena berlisensi GPL-2.0, yang bisa mewajibkan seluruh kode aplikasi ikut dibuka.

## Tes

```
npm test
```

Menguji parser ChordPro dan grid, transpose, konversi not angka (dengan contoh Sgala Puji Syukur), filter lagu, statistik Beranda, pengalihan aman setelah login, dan pembacaan link YouTube.

## Struktur folder

```
app/
  layout.tsx, globals.css       font, Toaster, token warna
  manifest.ts                   manifest PWA (nama, ikon, warna tema)
  service-worker-register.tsx   pasang service worker di build produksi
  login/                        halaman dan form login
  (app)/                        halaman yang butuh login
    layout.tsx                  sidebar, header HP, navigasi bawah
    page.tsx                    Beranda
    _home/                      bagian Beranda: hero, rak album, daftar lagu, tema, setlist
    songs/                      Daftar Lagu, filter A sampai Z
      actions.ts                simpan dan hapus lagu di server, cek admin
      _form/                    form lagu, pilih key, tombol hapus
      new/                      tambah lagu (admin)
      [id]/                     chord sheet, kontrol key, tampilan huruf atau angka
        edit/                   ubah data lagu (admin)
        chord/                  editor chord, impor not angka, hapus chord
    albums/
      page.tsx                  daftar album
      [id]/page.tsx             detail album
      [id]/edit/page.tsx        ubah album (admin)
      new/page.tsx              tambah album (admin)
      _form/                    form album, pilih cover, pilih lagu, tombol hapus
      actions.ts                simpan dan hapus album di server, cek admin
    setlists/
      page.tsx                  daftar setlist, akan datang dan sudah lewat
      actions.ts                simpan, hapus, isi, urutkan setlist, undang anggota di server
      _form/                    form setlist, tombol hapus
      _item/                    daftar lagu setlist, atur key, catatan, video, aransemen, tambah lagu
      new/                      buat setlist (WL dan admin)
      [id]/page.tsx             detail setlist
      [id]/_access/             daftar anggota dan undangan setlist
      [id]/edit/                ubah setlist (WL dan admin)
components/
  ui/                           komponen shadcn/ui
  album-card.tsx, album-cover.tsx, brand-mark.tsx, icon-tile.tsx, key-badge.tsx, key-select.tsx, page-hero.tsx, section-card.tsx
  youtube-embed.tsx             video YouTube rujukan, diputar di tempat
  sidebar.tsx, mobile-header.tsx, bottom-nav.tsx, nav-items.ts, user-menu.tsx
hooks/
  use-unsaved-guard.ts          peringatan sebelum meninggalkan form
lib/
  chord/                        parser ChordPro, transpose, not angka, tes
  supabase/                     env, klien browser dan server
  albums.ts, setlists.ts        query album, setlist, anggota setlist, dan URL cover
  cover-image.ts                potong dan kecilkan foto cover di browser
  songs.ts, song-filter.ts, song-stats.ts, auth.ts, ids.ts, youtube.ts
public/
  icons/                        ikon PWA dan logo (192, 512, favicon)
  sw.js                         service worker: cache aset, halaman offline
  offline.html                  halaman pengganti saat koneksi putus
proxy.ts                        penjaga halaman
next.config.ts                  Next.js, Tailwind, optimasi gambar, header keamanan
```

## Panduan warna

Gaya matte: tanpa gradien dan bayangan berpendar. Putih dominan, biru muda sampai biru tua, warna lain hanya untuk sorotan.

1. **Latar** `#F6F8FB`, kartu `#FFFFFF`, teks `#14213D`, teks pendukung `#5C6880`.
2. **Biru utama** `#2C5C9A` untuk tombol, key pria, dan elemen aktif.
3. **Biru muda** `#E3ECF7` untuk tile ikon, key wanita, dan latar lembut.
4. **Biru tua** `#1B3358` untuk lagu Worship, bagian Bridge, dan kartu Setlist.
5. **Sorotan** amber `#A86B12` di atas `#FBF3E4`, hanya untuk penanda "Chord" dan catatan teknis.
6. Bagian lagu: Verse biru muda, Chorus biru utama, Bridge biru tua, Intro garis biru.

## Catatan Next.js 16

1. File `middleware.ts` sudah diganti namanya menjadi `proxy.ts`.
2. Data dinamis seperti login dan query database harus dibungkus `<Suspense>`. Halaman `/songs` sudah mengikuti pola ini.
3. Pengaturan Tailwind ada di `next.config.ts` bagian `turbopack`. Jangan dihapus saat mengubah file itu.
4. Klien Supabase di server memanggil `await connection()` lebih dulu, karena library Supabase memakai `Date.now()` yang tidak boleh berjalan saat prerender.
5. Bacaan resmi ada di `node_modules/next/dist/docs/`.

## Langkah berikutnya

1. Offline penuh: simpan chord dan setlist terakhir ke penyimpanan perangkat (sekarang hanya halaman dan gambar yang di-cache service worker).
2. Riwayat perubahan setlist (tabel `setlist_logs` sudah terisi otomatis, tinggal ditampilkan).
3. Kelola tema dan peran pengguna dari dalam aplikasi.

## Performa

1. Halaman aplikasi dirender di server untuk tiap permintaan karena bergantung pada login. Bila terasa lambat, periksa dulu **region serverless function di Vercel**: buka Project Settings, bagian Functions, lalu pilih region terdekat (Singapura). Database Supabase memang ada di Singapura, jadi region yang jauh menambah ratusan milidetik per halaman.
2. Cover album dioptimasi otomatis lewat `next/image`: diunduh sekali, dikecilkan, lalu di-cache browser dan service worker.
3. Aset statis (font, ikon, chunk) di-cache service worker setelah dibuka pertama kali.
4. Menguji PWA di laptop: jalankan `npm run build` lalu `npm start` (bukan `npm run dev`), buka http://localhost:3000, cek tab Application di DevTools. Service worker sengaja tidak aktif saat dev supaya cache tidak mengganggu hot reload.
