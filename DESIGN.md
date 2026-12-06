# Kartu Ucapan: rencana desain

## Subjek
Generator kartu ucapan untuk keluarga dan teman di Indonesia: ulang tahun, Lebaran, Natal,
Tahun Baru, Imlek, wisuda, pernikahan, terima kasih. Pembuatnya mengisi kartu dalam satu
menit; penerimanya membuka link dari WhatsApp di HP.

## Ide
**Pos udara.** Website ini berperilaku seperti meja tulis di kantor pos:
- pilihan acara adalah deretan **perangko** bergerigi, masing-masing bergambar ilustrasi acaranya;
- kartu duduk di "meja" berwarna pekat yang warnanya mengikuti acara;
- penerima menerima **amplop pos udara** (tepi garis merah-biru, perangko, cap pos bertanggal)
  yang dibuka dengan sekali ketuk, lalu kartunya keluar.

Satu hal yang paling diingat: momen amplop dibuka. Sisanya tenang.

## Warna (bingkai aplikasi)
| Nama | Hex | Peran |
|---|---|---|
| Kertas | `#ffffff` | latar panel isian (gelap: `#10162e`) |
| Tinta | `#16204a` | teks (gelap: `#eef1ff`) |
| Merah pos | `#d7262e` | garis amplop, aksen kecil |
| Biru pos | `#1f47c7` | tombol utama, fokus, perangko terpilih |
| Meja | per acara | bidang penuh di belakang kartu |

Setiap acara punya 3 palet kartu sendiri (latar, tinta, 3 warna ilustrasi, warna meja).

## Huruf
- Antarmuka: **Familjen Grotesk** (400/600/700), satu keluarga saja.
- Kartu, dipilih pengguna: **Cormorant Garamond** (elegan), **Fredoka** (ceria), **Caveat** (tulisan tangan).
- Tulisan tangan di amplop: Caveat.

## Tata letak
```
Laptop                                   HP
+--------------------------------------+ +-----------+
| Kartu Ucapan                         | | judul     |
|//////// garis pos udara /////////////| +-----------+
+------------------------+-------------+ |  kartu    |
|                        | perangko x8 | |  (meja)   |
|      KARTU (4:5)       | untuk/dari  | +-----------+
|     di atas meja       | judul       | | tombol    |
|  (menempel saat gulir) | pesan       | | perangko  |
| [Salin link] [WA] ...  | warna/huruf | | isian ... |
+------------------------+-------------+ +-----------+
```
Meja menempel (sticky) di laptop. Di HP, pratinjau kecil muncul di pojok kanan bawah saat
kartu sudah tergulir keluar layar. Rata kiri di panel isian; kartu di tengah meja.

## Prinsip
- Kartu digambar di `<canvas>` 1080×1350, jadi pratinjau = gambar yang diunduh = yang dilihat penerima.
- Ilustrasi SVG buatan sendiri, diwarnai ulang oleh palet; perangko memakai ilustrasi yang sama.
- Gerak hanya sebagai jawaban atas aksi: ganti acara memunculkan semburan partikel singkat,
  membuka amplop memainkan satu urutan. Mati jika "kurangi gerakan" aktif.
- Data kartu ada di link itu sendiri (`#k=...`), tanpa server dan tanpa akun.

## Tinjauan terhadap pola "default AI"
- Bukan krem + serif + terakota, bukan hitam + hijau neon: bingkai putih/tinta biru dengan
  merah-biru pos udara yang memang berasal dari subjek.
- Tanpa label huruf kapital, tanpa eyebrow, tanpa 01/02/03, tanpa kartu seragam berbayang.
- Kartu acara awalnya berupa grid ikon emoji; diganti perangko bergerigi dengan ilustrasi asli
  karena perangko adalah benda dari dunia surat-menyurat.
