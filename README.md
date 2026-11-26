# WARTEG! — Juragan Warteg

Game time-management HTML5 canvas: kamu jadi juragan warteg. Pelanggan datang,
duduk, dan pesan nasi + lauk. Kamu yang meracik piringnya dari etalase dan
mengantar sebelum kesabaran mereka habis. Bertahan 3 hari (shift) dengan target
omzet yang makin naik, beli upgrade di antara hari, dan jadilah
**Juragan Warteg Sejati**.

> Dibangun 2026-11-27 sebagai project #43 program "1 Hari 1 Project".
> Mainkan lewat artifact Muse (slug `warteg-juragan-warteg`) — tidak ada deploy
> publik (Vercel hanya bila Junan menyetujui).

## Kenapa ide ini dipilih

Warteg itu tempat makan paling demokratis di Indonesia — semua orang pernah
makan di warteg, tapi belum ada game yang menjadikannya panggung utama. Drama
warteg itu nyata: pelanggan lapar, lauk habis, ibu-ibu rewel, bapak-bapak
borongan. Harga lauknya pun **nyata** (riset harga warteg 2026), jadi pemain
tanpa sadar belajar harga pasar sambil main.

## Fitur

- **5 tipe pelanggan** dengan kesabaran & pesanan berbeda: Kuli, Mahasiswa,
  Bapak-bapak (borongan 3–4 lauk), Ibu-ibu Rewel, Sopir Angkot (VIP, sering
  pesan es teh).
- **Menu warteg asli 2026**: Nasi Putih Rp 6.000 + 11 lauk (Ayam Goreng
  Rp 10.000, Telor Balado Rp 6.000, Orek Tempe Rp 6.000, Sayur Singkong
  Rp 6.000, Tongkol Balado Rp 8.000, Lele Goreng Rp 9.000, Tahu/Tempe Goreng
  Rp 2.500, Perkedel Rp 3.000, Kerupuk Rp 2.000, Es Teh Manis Rp 5.000).
  Sambal gratis, selalu ada.
- **Ekonomi beneran**: bayaran = harga pesanan; tip = 20% × harga × sisa
  kesabaran (dibulatkan ke 500); kombo antar berturut-turut (≥3 dapat bonus
  10%); pelanggan kabur = kombo reset + hati berkurang.
- **3 hari, 3 target**: Hari 1 Rp 120.000, Hari 2 Rp 200.000, Hari 3
  Rp 300.000 — masing-masing 75 detik, spawn makin cepat.
- **Toko upgrade antar-hari**: Kipas Angin Rp 40.000 (kesabaran 25% lebih
  lambat), Kursi Tambahan Rp 60.000 (4 kursi), Etalase Kaca Rp 50.000
  (tip ×1,25). Boleh dilewati.
- **3 hati per hari** — pelanggan kabur menghabiskan hati; hati habis = warteg
  tutup (game over).
- **Game feel**: partikel koin terbang ke HUD, uap mengepul dari etalase,
  teks melayang (+Rp, MANTAP!, KABUR!, KOMBO x3), screen shake saat pelanggan
  kabur, kartu transisi hari, ekspresi pelanggan berubah (senyum → cemas →
  marah).
- **Suara WebAudio** (tanpa file audio): ding, bunyi koin, buzz, nada sedih —
  plus tombol mute.
- **High-score** tersimpan di localStorage (`warteg-highscore`) + statistik
  akhir (terlayani, kabur, kombo tertinggi, total pendapatan).
- **Tanpa softlock**: pelanggan selalu pergi (dilayani atau kabur), timer hari
  selalu berakhir, toko selalu punya tombol LANJUT.

## Cara main

1. Ketuk pelanggan yang duduk untuk melihat pesanannya (tiket di rel bawah).
2. Ketuk lauk di etalase untuk menaruhnya di nampan. Ketuk lauk di nampan
   untuk membuangnya.
3. Kalau nampan sudah sama persis dengan pesanan, tekan **ANTAR** (atau ketuk
   lagi pelanggannya). Cepat = tip besar.
4. Jangan sampai bar kesabaran habis — pelanggan kabur dan hatimu berkurang.
5. Capai target omzet tiap hari, beli upgrade di toko, selesaikan Hari 3!

### Kontrol

| Aksi | Sentuh/klik | Keyboard |
|---|---|---|
| Pilih pelanggan | Ketuk pelanggan | Q / W / E / R (kursi 1–4) |
| Tambah lauk | Ketuk tombol lauk | 1–9, 0 (sesuai urutan etalase) |
| Buang lauk dari nampan | Ketuk lauk di nampan | — |
| Antar pesanan | Tombol ANTAR / ketuk pelanggan | Enter / Spasi |
| Jeda | Tombol ⏸ | P / Esc |
| Mulai / lanjut | Tombol MULAI | Enter |

## Cara menjalankan dari source

Tidak butuh build step, tidak butuh server:

```bash
# paling gampang: buka langsung di browser
open src/index.html        # macOS
xdg-open src/index.html    # Linux

# atau lewat server statis apa saja, misal:
npx serve src
python3 -m http.server --directory src 8000
```

Lalu buka `http://localhost:8000` di browser HP/desktop. Paling enak di layar
portrait (canvas 420×740).

## Tech stack

- HTML5 Canvas 2D — satu file, tanpa framework, tanpa dependensi runtime.
- JavaScript vanilla (IIFE, satu game loop `requestAnimationFrame` + delta
  time, state machine MENU → PLAYING → PAUSED → SHOP → GAME_OVER / WIN,
  object pooling untuk partikel).
- WebAudio API untuk semua suara (disintesis, tanpa file).
- localStorage untuk high-score.
- Font "Baloo 2" (Google Fonts) + fallback sistem.

## Struktur folder

```
2026-11-27-warteg/
├── README.md
├── .gitignore
├── src/
│   └── index.html        # game lengkap (single-file, 1224 baris)
├── tests/
│   └── verify.js         # harness verifikasi jsdom (35 checks, lihat bawah)
└── openspec/
    └── changes/
        └── archive/
            └── 2026-11-27-warteg/
                ├── proposal.md
                ├── design.md
                ├── tasks.md
                └── specs/warteg/spec.md
```

## Verifikasi

Verifikasi mandiri dilakukan dua lapis:

1. **Audit builder** (live probe): menu tampil penuh di mobile & desktop,
   2 pesanan selesai dengan hitungan uang yang dicek persis terhadap spec
   (pesanan Rp 26.000 dibayar Rp 30.500; Rp 12.000 dibayar Rp 14.500),
   alur pelanggan kabur → hati habis → GAME_OVER terverifikasi, 0 console
   error. SHOP & WIN tidak sempat dimainkan live sampai habis (butuh main
   cepat berkelanjutan), tapi berbagi jalur kode dengan layar akhir yang
   terverifikasi.
2. **Harness jsdom saya sendiri** (`tests/verify.js`): mensimulasikan alur
   penuh dengan canvas stub — mulai, layani 2 pelanggan (termasuk pesanan
   salah yang diblokir + lauk dibuang dari nampan), jeda/lanjut, pelanggan
   kabur, hati habis → GAME_OVER, high-score tersimpan, restart, SHOP +
   beli Kipas Angin + lanjut Hari 2, WIN di Hari 3, MAIN LAGI.
   **Hasil: 35/35 checks hijau, 0 runtime error.**

Menjalankan harness (butuh `jsdom`):

```bash
npm install --no-save jsdom
node tests/verify.js
```

## Catatan / temuan saat build

- Timer hari sengaja **berhenti selama kartu transisi hari (1,8 dtk)** — pemain
  tidak kehilangan waktu saat membaca "HARI 2 — Target Rp 200rb".
- Menambah lauk tanpa pelanggan terpilih otomatis memilih pelanggan yang
  paling lama menunggu (paling tidak sabar) — mengurangi tap yang sia-sia.
- Semua aset visual digambar prosedural di canvas (wajah, lauk, etalase) —
  tidak ada sprite/foto berlisensi. Nama "Warteg Bahari" dipakai sebagai nama
  warteg generik, bukan merek yang diklaim.
- Font Google Fonts diblokir di sandbox audit builder tapi termuat normal di
  halaman publik; fallback font sistem sudah diukur tetap muat.
- Yang **sengaja tidak dibuat**: mode endless (game selesai di Hari 3),
  simpan progres antar-sesi selain high-score, dan multiplayer — ketiganya
  di luar scope game harian satu sesi.
