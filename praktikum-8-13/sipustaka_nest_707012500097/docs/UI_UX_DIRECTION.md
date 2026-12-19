# Arah UI/UX SiPustaka (Tahap Persiapan Praktikum 13)

Dokumen ini menjadi acuan tahap implementasi frontend berikutnya. Frontend React yang ada tidak diubah pada tahap ini; arah ini menjaga alur bisnis dan kontrak API yang sama.

## Karakter visual

- Modern, bersih, tenang, dan terasa seperti katalog perpustakaan kampus.
- Palet utama cream, cokelat, dan netral; hindari warna hijau sebagai warna utama.
- Kontras teks cukup, sudut membulat sedang, bayangan halus, tanpa dekorasi berlebihan.

## Token warna yang disarankan

| Peran | Warna | Contoh penggunaan |
| --- | --- | --- |
| Background | `#FAF6EF` | Latar halaman |
| Surface | `#FFFFFF` | Kartu, tabel, modal |
| Surface muted | `#F3EADF` | Header tabel, field read-only |
| Primary | `#6B4A32` | Tombol utama, tautan aktif |
| Primary hover | `#563A26` | Hover tombol utama |
| Accent | `#C89B6D` | Badge, highlight ringan |
| Border | `#E7DCCF` | Garis kartu dan input |
| Text | `#2F2620` | Judul dan teks utama |
| Text muted | `#7A6A5E` | Metadata, helper text |
| Success | `#4F7A5A` | Notifikasi berhasil |
| Warning | `#B7791F` | Status Dipinjam |
| Danger | `#B4493F` | Error, aksi hapus |

## Tipografi dan spacing

- Font UI: Inter atau system sans-serif; fallback aman untuk desktop/mobile.
- Judul halaman 24–28 px, judul kartu 16–18 px, body 14 px, metadata 12–13 px.
- Spacing berbasis 4/8 px; padding kartu 16–24 px; lebar konten maksimum nyaman dibaca.
- Label form selalu terlihat; error validasi ditempatkan di bawah input terkait.

## Layout

- Desktop: sidebar kiri tetap (240 px) berisi navigasi Katalog, Peminjaman Saya, dan aksi tambah buku saat login; topbar berisi pencarian/pengguna.
- Mobile: sidebar berubah menjadi drawer; tombol menu di topbar; kartu katalog satu kolom; tabel dapat digulir horizontal atau berubah menjadi kartu.
- Konsistenkan lebar kontainer, jarak antar-section, dan posisi tombol utama.

## Komponen dan state

- Katalog: grid kartu sampul, badge stok, pencarian, pagination.
- Detail buku: panel sampul + metadata + aksi pinjam/edit/hapus sesuai autentikasi.
- Form buku: pratinjau sampul, validasi per field, state menyimpan.
- Peminjaman: daftar kartu/tabel, badge status (`Dipinjam`, `Dikembalikan`), modal tambah/edit, aksi kembalikan dan hapus.
- Notifikasi: success, error, warning, info; error 403 ditampilkan sebagai pesan akses ditolak yang jelas.
- State wajib: loading skeleton/spinner, empty state, error state dengan tombol coba lagi, success feedback setelah mutasi.
- Fokus keyboard terlihat, tombol disabled saat proses, dan konfirmasi sebelum hapus.

## Kompatibilitas

- Semua request tetap melalui `apiRequest()` dengan Bearer token dari `localStorage`.
- Endpoint, field, format error 422, dan bentuk pagination mengikuti kontrak Laravel yang dirangkum di `README.md`.
- Perubahan UI tidak boleh mengubah alur bisnis: buku publik dapat dibaca tanpa login, mutasi buku memerlukan login, peminjaman hanya untuk data milik pengguna sendiri.
