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
| `art.js` | Data acara: palet warna, contoh pesan, ilustrasi SVG |
| `app.js` | Menggambar kartu di canvas, partikel, link berbagi, unduh gambar |
| `DESIGN.md` | Rencana desain dan alasannya |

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
