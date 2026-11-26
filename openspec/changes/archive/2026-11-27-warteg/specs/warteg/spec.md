# Spec — WARTEG! Juragan Warteg

## Ringkasan

Game time-management: layani pelanggan warteg secepat & setepat mungkin selama
3 hari (shift), capai target omzet tiap hari, beli upgrade di antara hari.

## Data nyata (harga warteg 2026, riset menukuliner.net 19 Nov 2026)

Nasi putih selalu termasuk di tiap pesanan (Rp 6.000). Lauk:

| Lauk | Harga |
|---|---|
| Ayam Goreng | Rp 10.000 |
| Telor Balado | Rp 6.000 |
| Orek Tempe | Rp 6.000 |
| Sayur Singkong | Rp 6.000 |
| Tongkol Balado | Rp 8.000 |
| Lele Goreng | Rp 9.000 |
| Tahu Goreng | Rp 2.500 |
| Tempe Goreng | Rp 2.500 |
| Perkedel | Rp 3.000 |
| Kerupuk | Rp 2.000 |
| Es Teh Manis | Rp 5.000 |

Sambal gratis, selalu ada.

## Tipe pelanggan

| Tipe | Kesabaran | Pesanan | Ciri |
|---|---|---|---|
| Kuli | 26 dtk | nasi + 2 lauk | standar |
| Mahasiswa | 18 dtk | nasi + 1–2 lauk | cepat lapar, tip kecil |
| Bapak-bapak | 34 dtk | nasi + 3–4 lauk | borongan, bayar besar |
| Ibu-ibu Rewel | 20 dtk | nasi + 2–3 lauk | tip besar kalau cepat |
| Sopir Angkot | 30 dtk | nasi + 3 lauk + es teh (70%) | VIP, tip besar |

## Requirements

### R1 — State machine

- SHALL: game punya state eksplisit MENU, PLAYING, PAUSED, SHOP, GAME_OVER, WIN.
- WHEN game dibuka THEN tampil MENU (judul, cara main singkat, tombol MULAI,
  high-score terakhir).
- WHEN tombol MULAI ditekan THEN state PLAYING hari 1 dimulai, timer hari jalan.

### R2 — Pelanggan datang & duduk

- SHALL: pelanggan spawn berkala dan duduk di kursi kosong (maks 3 kursi, 4
  bila upgrade Kursi Tambahan dibeli).
- WHEN pelanggan duduk THEN muncul bubble pesanan (nasi + lauk + kadang es teh)
  dan bar kesabaran mulai berkurang.
- WHEN bar kesabaran habis THEN pelanggan pergi marah: kombo reset, hati -1,
  teks "KABUR!" melayang.
- WHEN hati mencapai 0 THEN hari gagal → GAME_OVER.

### R3 — Meracik & mengantar pesanan

- SHALL: tap pelanggan memilihnya (tiket pesanan tampil di rel bawah); tap
  tombol lauk di etalase menambahkan lauk ke nampan pelanggan terpilih; tap
  lauk di nampan menghapusnya.
- WHEN nampan sama persis dengan pesanan THEN tombol ANTAR aktif.
- WHEN ANTAR ditekan (atau tap pelanggan saat nampan cocok) THEN pesanan
  terkirim: koin beterbangan ke HUD, pelanggan senang lalu pergi, kursi kosong.
- WHEN nampan tidak cocok THEN ANTAR nonaktif dan tap pelanggan memberi getar
  + teks "Belum pas!" (tidak ada softlock: lauk bisa dihapus kapan saja).

### R4 — Uang, tip & kombo

- SHALL: bayaran = harga nasi + harga lauk (+ es teh bila ada).
- WHEN pesanan diantar THEN tip = 20% × harga pesanan × sisa kesabaran
  (0–100%), dibulatkan ke 500 terdekat; upgrade Etalase Kaca mengalikan tip
  ×1,25.
- WHEN antar berturut-turut tanpa ada pelanggan kabur THEN kombo naik
  (×1, ×2, ×3…); kombo ≥3 menambah bonus 10% dari harga pesanan.
- WHEN pelanggan kabur THEN kombo reset ke 0.

### R5 — Hari, target & toko

- SHALL: tiap hari berdurasi 75 detik; target omzet Hari 1 Rp 120.000,
  Hari 2 Rp 200.000, Hari 3 Rp 300.000.
- WHEN timer hari habis THEN bila omzet hari ≥ target → SHOP (toko upgrade),
  bila kurang → GAME_OVER.
- WHEN di SHOP THEN pemain bisa membeli maksimal 1 dari 3 upgrade dengan koin
  (Kipas Angin Rp 40.000, Kursi Tambahan Rp 60.000, Etalase Kaca Rp 50.000)
  atau langsung LANJUT tanpa beli; tombol LANJUT selalu tersedia.
- WHEN hari 3 selesai dengan target tercapai THEN WIN.

### R6 — Kontrol

- SHALL: semua aksi bisa dilakukan dengan tap/klik; keyboard: 1–9/0 pilih lauk,
  Q/W/E/R pilih kursi, Enter/Space antar pesanan pelanggan terpilih, P jeda.
- WHEN tombol jeda ditekan THEN state PAUSED (overlay + tombol LANJUT & ULANG).

### R7 — Suara & game feel

- SHALL: ada suara WebAudio (ding saat antar, bunyi koin, buzz saat salah,
  nada sedih saat pelanggan kabur) + tombol mute.
- SHALL: ada partikel koin, uap dari etalase, teks melayang (+Rp, MANTAP!,
  KABUR!), dan shake layar saat pelanggan kabur.
- WHEN pelanggan dilayani cepat (kesabaran > 75%) THEN tampil teks "MANTAP!".

### R8 — High-score & statistik

- SHALL: high-score (omzet total terbaik 3 hari) tersimpan di localStorage
  kunci `warteg-highscore` dan tampil di MENU & layar akhir.
- WHEN game berakhir (menang/kalah) THEN tampil statistik: pelanggan dilayani,
  pelanggan kabur, kombo tertinggi, omzet total.

### R9 — Anti-softlock & edge case

- SHALL: tidak ada kondisi yang membuat game macet: pelanggan selalu pergi
  (dilayani atau kabur), timer hari selalu berakhir, SHOP selalu punya tombol
  LANJUT.
- WHEN semua kursi kosong dan hari masih berjalan THEN pelanggan baru tetap
  spawn sampai timer habis.
- WHEN pemain menekan ANTAR tanpa pelanggan terpilih THEN tidak terjadi apa-apa
  (tanpa error).

### R10 — Tampilan

- SHALL: layout portrait mobile-first (canvas logis 420×740, skala ke layar),
  semua teks terbaca di HP, tanpa teks placeholder/lorem ipsum.
- SHALL: semua visual original (gambar prosedural canvas), copy Bahasa
  Indonesia natural.
