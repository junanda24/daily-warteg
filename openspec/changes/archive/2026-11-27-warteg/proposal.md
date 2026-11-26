# Proposal — WARTEG! Juragan Warteg

- **Tanggal:** 2026-11-27
- **Slug:** `warteg`
- **Nama:** WARTEG! — Juragan Warteg
- **Jenis:** Game (HTML5 canvas, web artifact static)
- **Backend:** Tidak ada (client-side only, localStorage untuk high-score)
- **Repo:** `junanda24/daily-warteg`

## Apa ini

Game time-management ala Diner Dash dengan rasa Indonesia banget: kamu jadi juragan
warteg. Pelanggan datang, duduk di kursi, pesan nasi + lauk. Kamu yang meracik
piringnya dari etalase, mengantar tepat waktu sebelum kesabaran mereka habis,
mengumpulkan omzet, dan bertahan 3 hari (shift) dengan target omzet yang makin
naik. Di antara hari ada toko upgrade: kipas angin (pelanggan lebih sabar),
kursi tambahan, etalase kaca (tip lebih besar).

## Kenapa ide ini mengejutkan

- Warteg itu tempat makan paling demokratis di Indonesia — semua orang pernah
  makan di warteg, tapi belum ada game yang menjadikannya panggung utama.
  "Kok kepikiran sih" — karena warteg justru penuh drama: pelanggan lapar,
  lauk habis, ibu-ibu rewel, bapak-bapak borongan.
- Harga lauknya **nyata** (riset harga warteg 2026: nasi Rp 6.000, ayam goreng
  Rp 10.000, telor balado Rp 6.000, orek tempe Rp 6.000, lele goreng Rp 9.000,
  dst.) — pemain tanpa sadar belajar harga pasar.
- Bukan sekadar klik-klik: ada ekonomi (omzet vs target), manajemen risiko
  (hati, kombo, tip berbasis kecepatan), dan progresi (upgrade antar-hari).

## Kenapa bentuk ini

- **Game, bukan web app:** mekanik time-management paling hidup sebagai game;
  web app kalkulator warteg sudah pasti receh.
- **Canvas full-screen portrait:** kontrol tap langsung di meja & etalase,
  game feel (partikel koin, uap, shake) butuh loop gambar, bukan DOM.
- **Tanpa backend:** semua state di memori + localStorage; tidak ada data yang
  butuh server. Backend di sini cuma menambah kompleksitas tanpa nilai.

## Uji bar scope

- Bukan utilitas satu fungsi: ada alur end-to-end (menu → 3 hari → toko →
  menang/kalah), state bertahan (koin, upgrade, high-score), 5 tipe pelanggan,
  12 lauk, sistem kombo/tip/hati.
- Sekelas patokan (JUKIR!/TAWAR!/BengkelCheck): ya — game dengan data nyata +
  ekonomi + progresi.

## Anti-AI-slop

Copy Bahasa Indonesia natural, gaya warteg (bukan bahasa template AI):
"Mantap, laris manis!", "Waduh, kabur tuh pelanggan!", "Juragan Warteg Sejati!".
Tanpa lorem ipsum, tanpa placeholder.

## IP check

Semua aset visual digambar prosedural dengan canvas (wajah pelanggan, lauk,
etalase) — tidak ada sprite/karakter berlisensi, tidak ada foto pihak ketiga.
Nama "Warteg Bahari" dipakai sebagai nama generik warteg (bukan merek dagang
yang diklaim), tanpa logo asli.

## Kepatuhan standar

- `CODE_STANDARDS.md`: ES modules dalam satu file game (IIFE/module scope),
  `const` default, `===`, tanpa `console.log` di build akhir.
- `ARCHITECTURE.md` §5 (Game): satu game loop `requestAnimationFrame` + delta
  time, state machine eksplisit (MENU → PLAYING → PAUSED → SHOP → GAME_OVER /
  WIN), object pooling untuk partikel, input keyboard + touch, high-score di
  localStorage.
