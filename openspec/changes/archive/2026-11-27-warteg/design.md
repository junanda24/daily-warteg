# Design — WARTEG! Juragan Warteg

## Stack

- **Satu file HTML statis** (web artifact): `index.html` — struktur + `<canvas>` +
  `<style>` + `<script>` (IIFE, module scope). Tanpa build step, tanpa dependensi
  runtime (font Google Fonts "Fredoka" + fallback sistem bila offline).
- **Canvas 2D**, ukuran logis 420×740 (portrait), diskalakan via CSS + DPR.
- **Tanpa backend.** State di memori; high-score di localStorage lewat satu
  modul `store`.

## Arsitektur (ARCHITECTURE.md §5 — Game)

```
index.html
  DATA      — MENU (lauk + harga), CUSTOMER_TYPES, UPGRADES, DAYS (target/durasi)
  STATE     — satu objek state: screen, day, coins, wallet, hearts, combo,
              customers[], tray, selectedSeat, particles[], floaters[], time
  AUDIO     — modul WebAudio: ding/coin/buzz/sad/click, mute flag
  STORE     — localStorage wrapper (high-score)
  INPUT     — pointer (tap/klik) + keyboard → hit-test rect tombol
  UPDATE    — spawn, patience, timer, particles (delta time)
  RENDER    — per screen: menu / playing (meja, pelanggan, etalase, HUD) /
              shop / game over / win
  LOOP      — satu requestAnimationFrame + delta time
```

State buckets (lima keranjang, ARCHITECTURE.md §2 — diadaptasi ke game
single-file):

1. **Lokal (state objek):** semua state permainan (screen, customers, tray,
   coins, combo) — satu objek, tidak ada variabel global berserakan.
2. **URL:** tidak dipakai (game bukan halaman shareable).
3. **Server state:** tidak ada (tanpa backend).
4. **Global client UI:** flag mute + high-score (localStorage).
5. **Form:** tidak ada.

## Layout layar bermain (420×740)

```
┌──────────────────────────────┐
│ HUD: Hari 1 | Omzet | ♥♥♥ | ⏸│  y 0–64
│ Target: Rp 120rb  [bar waktu]│
├──────────────────────────────┤
│  Dinding warteg + jam dinding │
│  ┌──┐  ┌──┐  ┌──┐  ┌──┐      │  kursi + pelanggan
│  │😊│  │😟│  │  │  │  │      │  (bubble pesanan di atas)
│  └──┘  └──┘  └──┘  └──┘      │
│  ──── meja kayu ────────────  │
├──────────────────────────────┤
│  ETALASE (grid lauk 4×3)     │  tombol lauk + harga
├──────────────────────────────┤
│  Rel pesanan: tiket + nampan  │  + tombol ANTAR
└──────────────────────────────┘
```

## Visual

- Palet warteg: dinding krem hangat (#FFF3D6), etalase hijau warteg (#1E7A4C),
  aksen oranye (#F97316), meja kayu (#8B5E34), lantai cokelat muda. Flat color,
  tanpa gradient dekoratif.
- Pelanggan: kepala bulat prosedural (kulit bervariasi, rambut/topi/kerudung
  sesuai tipe), ekspresi berubah dengan kesabaran (senyum → cemas → marah).
- Lauk: ikon prosedural (piring + bentuk khas: ayam = paha, telor = oval
  merah balado, tempe = balok cokelat, dst.) + label harga.
- Delight: uap mengepul dari etalase (partikel), koin terbang ke HUD, teks
  melayang, shake saat pelanggan kabur, langit/jam dinding berubah per hari.

## Animasi / game feel

- Pelanggan masuk dengan slide-in; bubble pesanan pop.
- Serve: koin terbang (pool partikel), pelanggan melompat senang, "MANTAP!".
- Kabur: shake layar 200ms, pelanggan jalan keluar, "KABUR!".
- Transisi hari: kartu "HARI 2 — Target Rp 200rb" zoom-in.
- Semua animasi berbasis delta time (frame-rate independent).

## Audio (WebAudio, tanpa file)

- `ding` (antar): sine 880→1320 Hz, 0.15 dtk.
- `coin`: dua nada square pendek (988, 1319 Hz).
- `buzz` (salah): sawtooth 140 Hz, 0.2 dtk.
- `sad` (kabur): turun 400→200 Hz.
- `click`: blip 600 Hz.
- Dibuat setelah gesture pertama (aturan autoplay browser). Tombol mute di HUD.

## Verifikasi

- jsdom + stub canvas 2D: simulasi alur MENU → mulai → pilih pelanggan →
  tambah lauk → antar → koin bertambah; pelanggan kabur saat kesabaran habis;
  timer hari berakhir → SHOP/GAME_OVER; tidak ada error console.
- Cek manual di artifact: semua tombol merespons, tidak ada teks placeholder,
  layout pas di lebar HP.
