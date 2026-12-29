# Bilas Laundry

Website sederhana untuk usaha laundry: hitung biaya, keranjang pesanan, booking jemput, paket langganan, lacak status cucian, dan halaman admin untuk mencatat transaksi. Dibuat dengan HTML, CSS, dan JavaScript murni (tanpa framework).

**Demo:** https://mariaperonika12.github.io/laundry/

## Fitur untuk pelanggan

**Pemesanan**
- **Kalkulator biaya** berdasarkan layanan, jumlah (kg, pasang, atau m²), dan antar-jemput, dengan validasi input dan estimasi tanggal selesai
- **Keranjang pesanan** untuk menggabungkan beberapa layanan, dengan **kode promo** (`HEMAT10`, `HEMAT5K`)
- **Pesan lewat WhatsApp** dengan detail pesanan terisi otomatis
- **Booking jemput cucian** dengan tanggal besok terisi otomatis, serta nama dan nomor HP yang diingat browser
- **Simpan pesanan dan kode pesanan** (contoh: `BL-1234`) dengan tombol salin kode
- **Lacak cucian**: status Dijemput, Dicuci, Disetrika, Diantar (simulasi demo)

**Informasi**
- **Daftar harga**, enam kartu layanan (termasuk cuci sepatu dan karpet), galeri sebelum dan sesudah
- **Paket langganan** (Hemat, Plus, Keluarga) dengan **rekomendasi paket** berdasarkan kg per bulan
- **Testimoni** dan **ulasan pelanggan** dengan rating bintang
- **FAQ** berbentuk accordion dengan kolom pencarian (tekan `/` untuk langsung mencari)
- **Peta Google Maps**, tautan alamat, dan **penanda buka/tutup** di bagian kontak

**Kenyamanan**
- Tombol WhatsApp melayang, tombol kembali ke atas, tombol bagikan situs, dan sapaan sesuai waktu
- **Mode terang dan gelap** dengan tema **gradiasi hijau & pink**, pilihan tersimpan di browser
- **Navbar kaca lengket**, menu responsif di HP, tombol jeda efek busa (`🫧`), animasi goyang-goyang & busa sabun terbang interaktif
- Kalkulator mengingat pilihan terakhir pengunjung
- Animasi muncul saat halaman digulir (mati otomatis jika perangkat meminta gerakan dikurangi)
- Judul tab berubah saat ditinggal, halaman `404.html` kustom, dan pesan cadangan jika JavaScript mati
- Tampilan responsif untuk HP dan komputer

## Fitur untuk pemilik (admin)

Buka `admin.html` untuk:

- Melihat ringkasan booking, pendapatan lunas, dan tagihan yang belum dibayar
- Melihat daftar booking dan menjadikannya transaksi
- Mencatat transaksi (metode Tunai, Transfer, atau QRIS) dan mengubah status lunas
- Mengunduh riwayat transaksi sebagai file CSV

## Teknologi yang digunakan

**Bahasa dan dasar web**

| Teknologi | Dipakai untuk |
|---|---|
| HTML5 | Struktur semua halaman: elemen semantik (`header`, `section`, `main`, `footer`), formulir, `details` untuk FAQ, dan `iframe` untuk peta |
| CSS3 | Tampilan responsif: variabel CSS (`:root`) untuk tema gradiasi hijau & pink, Grid dan Flexbox, media query, animasi (`@keyframes`), `clip-path`, dan `prefers-color-scheme` untuk mode gelap |
| JavaScript (vanilla) | Semua logika tanpa framework dan tanpa library: kalkulator, keranjang, booking, lacak status, ulasan, dan admin |

**Fitur browser (Web API) yang dipakai**

| API | Dipakai untuk |
|---|---|
| `localStorage` | Menyimpan pesanan, keranjang, booking, ulasan, transaksi, dan pilihan tema |
| `IntersectionObserver` | Animasi muncul saat halaman digulir |
| Clipboard API | Tombol salin kode pesanan dan tautan situs |
| Web Share API | Tombol bagikan situs di HP |
| Page Visibility API | Judul tab berubah saat ditinggal |
| `Blob` dan `URL.createObjectURL` | Unduh riwayat transaksi sebagai file CSV |
| `Intl` / `toLocaleString("id-ID")` | Format rupiah dan tanggal berbahasa Indonesia |

**Layanan dan alat pihak ketiga**

| Layanan | Dipakai untuk |
|---|---|
| Google Fonts | Huruf Bricolage Grotesque dan Figtree |
| Google Maps (embed) | Peta lokasi di bagian kontak |
| WhatsApp (`wa.me`) | Pesan pesanan, booking, dan paket dengan teks terisi otomatis |
| Bootstrap 5 (CDN) | Hanya untuk halaman contoh `bootstrap.html` |
| Git dan GitHub | Pengelolaan versi dan penyimpanan kode |
| GitHub Pages | Hosting situs statis |
| Visual Studio Code | Editor kode (pengaturan gaya di `.editorconfig`) |

Proyek ini tidak memakai backend, database, maupun *build tool*. Semua data tersimpan di browser pengunjung.

## Cara menjalankan

1. Unduh atau clone repositori ini.
2. Buka `index.html` di browser.

## Cara deploy ke GitHub Pages

1. Unggah semua file ke repositori GitHub (di akar, bukan di dalam subfolder).
2. Buka **Settings → Pages**.
3. Pada **Source**, pilih **Deploy from a branch**.
4. Pilih branch **main** dan folder **/ (root)**, lalu klik **Save**.
5. Tunggu satu sampai dua menit. Alamat situs muncul di bagian atas halaman Pages.

## Struktur file

- `index.html`: halaman utama
- `admin.html`: halaman admin booking dan transaksi
- `bootstrap.html`: versi sederhana memakai Bootstrap
- `404.html`: halaman tidak ditemukan
- `syarat.html`: halaman syarat dan ketentuan
- `style.css`: tampilan
- `script.js`: kalkulator, keranjang, booking, pesanan, lacak status, ulasan, tema, dan animasi
- `robots.txt`: pengaturan penelusuran mesin pencari
- `CHANGELOG.md`: riwayat perubahan
- `.gitignore`: daftar file yang tidak diunggah ke Git
- `.editorconfig`: pengaturan gaya penulisan kode di editor
- `LICENSE`: lisensi MIT
- `manifest.json`, `sw.js`, `sitemap.xml`, `og-image.svg`: file pendukung (PWA, peta situs, dan gambar pratinjau tautan)

## Mengubah data usaha

- Nama, alamat, jam buka, dan harga ada di `index.html`.
- Nomor WhatsApp ada di `script.js` (variabel `WA`) dan di `index.html` (tautan `wa.me`). Gunakan format `62...` tanpa angka 0 di depan dan tanpa tanda `+`.
- Alamat untuk peta ada di tautan Google Maps dan atribut `src` pada `iframe` di `index.html`.
- Kode promo ada di objek `PROMO`, dan harga paket di objek `PAKET`, keduanya di `script.js`.
- Jam buka untuk penanda buka/tutup ada di bagian bawah `script.js`.

## Catatan

- Pelacakan status hanya simulasi di sisi browser.
- Data booking, ulasan, keranjang, dan transaksi tersimpan per browser dan perangkat, belum tersambung antar-perangkat. Halaman admin juga belum memakai password. Untuk pemakaian sungguhan dibutuhkan server dan database.
- Rencana berikutnya: login admin dan penyimpanan data di server.

## Kontribusi

Saran dan perbaikan sangat diterima. Buka *issue* di GitHub atau kirim *pull request* dengan deskripsi singkat perubahan Anda.

## Pembuat

Dibuat oleh [MariaPeronika12](https://github.com/MariaPeronika12) sebagai proyek website laundry.

## Terakhir diperbarui

29 Desember 2026