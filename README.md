# Kartu Ucapan

Website untuk membuat kartu ucapan beranimasi (ulang tahun, Idul Fitri, Natal, Tahun Baru,
Imlek, wisuda, pernikahan, terima kasih) lalu mengirimnya lewat link. Penerima membuka
amplop pos udara, kartunya keluar dengan animasi.

HTML, CSS dan JavaScript murni, tanpa framework dan tanpa server: isi kartu disimpan di
dalam link itu sendiri (`#k=...`).

## File

| File | Isi |
|---|---|
| `index.html` | Struktur halaman: pembuat kartu dan tampilan penerima |
| `style.css` | Semua tampilan, termasuk perangko dan amplop |
| `art.js` | Data acara: palet warna, contoh pesan, ilustrasi SVG dan bagian yang bergerak |
| `music.js` | Kotak musik Web Audio dan melodi tiap acara |
| `app.js` | Kartu hidup (canvas + SVG), momen interaktif, partikel, link berbagi, unduh gambar |
| `DESIGN.md` | Rencana desain dan alasannya |

## Momen dan lagu

Setelah amplop dibuka, penerima mengetuk kartu untuk memainkan satu momen, lalu lagu diputar.
Ulang tahun berbeda: tidak ada amplop. Penerima masuk ke ruangan gelap, menyalakan lilin di kue
tiga tingkat sambil lagu diputar, lalu meniupnya. Lampu menyala, konfeti dan balon keluar, baru
kartunya muncul.

| Acara | Momen | Lagu |
|---|---|---|
| Ulang tahun | Kue besar dulu: nyalakan lilin, tiup, pesta, lalu kartu muncul | Happy Birthday to You (domain publik) |
| Idul Fitri | Lentera dan jendela masjid menyala | Hari yang Fitri (melodi asli) |
| Natal | Bintang berputar, lampu pohon berkedip | Jingle Bells (domain publik) |
| Tahun Baru | Hitung mundur 3, 2, 1 lalu kembang api | Auld Lang Syne (domain publik) |
| Imlek | Lampion bercahaya, koin emas melompat | Lampion Merah (melodi asli) |
| Wisuda | Topi toga dilempar | Langkah Berikutnya (melodi asli) |
| Pernikahan | Dua cincin menyatu | Bridal Chorus, Wagner (domain publik) |
| Terima kasih | Buket bunga mekar | Untukmu (melodi asli) |

Lagu dibuat langsung oleh browser (Web Audio), tanpa file MP3. Pengirim bisa mematikan lagu
untuk penerima; penerima bisa mematikannya dengan tombol di pojok kanan atas.
Gambar PNG yang diunduh selalu menampilkan keadaan akhir kartu.

## Menjalankan di komputer

Butuh Python (sudah terpasang di Windows ini):

```powershell
python -m http.server 5180 --directory C:\Software\KartuUcapan
```

Lalu buka http://localhost:5180

## Online gratis

Folder ini bisa langsung di-hosting apa adanya, tanpa proses build:

- **Netlify Drop**: buka https://app.netlify.com/drop dan seret folder ini ke sana.
- **GitHub Pages**: push ke repo GitHub, lalu Settings, Pages, pilih branch `main`.
- **Vercel**: `npx vercel` di folder ini.

## Menambah acara baru

Tambahkan satu objek di `OCCASIONS` dan satu fungsi ilustrasi di `ART` di dalam `art.js`.
Ilustrasi memakai `viewBox="0 0 900 630"` dan warna dari palet (`p.bg`, `p.ink`, `p.a`, `p.b`, `p.c`).
