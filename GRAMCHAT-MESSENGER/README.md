# GramChat Messenger — versi 1.2.5

Frontend statis (`index.html`) + backend Supabase (`schema.sql`). Hosting statis (GitHub Pages, Vercel, Netlify) hanya menyajikan `index.html`; database, auth, realtime, storage berjalan di Supabase.

## Pasang (sekitar 10 menit, tanpa mengedit kode)
1. Buat proyek gratis di supabase.com.
2. **Authentication → Providers → Email**: matikan **Confirm email**.
3. **SQL Editor**: tempel seluruh `schema.sql`, jalankan.
4. Unggah folder ini ke GitHub Pages / Netlify / Vercel (tanpa build; root = folder ini). Perlu HTTPS.
5. Buka situsnya. Layar "Hubungkan backend" muncul: tempel **Project URL** dan kunci **anon public** (Project Settings → API). Kunci `service_role` ditolak otomatis. Pengaturan tersimpan di browser tiap pengguna; supaya semua pengguna tidak perlu mengisi, isi `CONFIG.SUPABASE_URL` dan `CONFIG.SUPABASE_ANON_KEY` di `index.html` (kunci anon memang publik, dijaga RLS).
6. Akun admin: daftarkan segera username `OwnerAliyaz.id` (huruf kecil semua, aturan username aplikasi) dengan password pilihanmu. Yang pertama mendaftar dengan username itu otomatis mendapat ID `ALIYAZGRP`, centang biru, dan menjadi pemilik grup Global. Password `admin123` tidak ditanam di kode untuk Supabase; kalau kamu pakai itu, ganti setelah masuk. Pengguna lain mendapat ID `+kode negara` + 6 digit (mis. `+62081001`) sesuai negara yang dipilih saat daftar; ID dan negara tidak bisa diubah.

"Coba dulu tanpa backend" membuka mode demo lokal (data hanya di browser itu, tidak lintas perangkat).

## Panggilan suara/video
WebRTC dengan signaling lewat Supabase Realtime dan STUN Google. Untuk jaringan ketat isi `CONFIG.TURN` dengan server TURN (coturn atau layanan TURN). Wajib HTTPS.

## Versi
Sumber tunggal: `APP.version` di `index.html`. `.github/workflows/bump-version.yml` menaikkan patch tiap push ke `main`.

## Status pengujian
- `schema.sql` dijalankan di PostgreSQL 16 dengan stub Supabase: tabel, trigger, dan fungsi terbentuk. Uji RLS lolos: pesan tidak bisa dipalsukan pengirimnya, non-anggota tidak melihat pesan grup, non-admin tidak bisa kick atau ubah pengaturan grup.
- Sintaks JavaScript lolos. Logika penyimpanan demo diuji lewat Node.
- **Belum diuji di Supabase asli maupun end-to-end di browser**, dan panggilan WebRTC belum diuji sama sekali.

## Fitur tambahan
- **Kunci chat**: tombol 🔒 di header chat atau klik kanan di daftar chat. PIN 4-6 angka dibuat saat pertama dipakai; chat terkunci menyembunyikan pratinjau dan butuh PIN saat dibuka. Ini kunci tampilan: isi pesan di database tidak dienkripsi.
- **Sematkan**: tombol 📌, maksimal 5 chat atau grup.
- **WhatsApp**: nomor opsional di Profil, kode negara otomatis. Nomor hanya tampil ke orang lain jika dicentang "Tampilkan ke semua orang" (ditegakkan RLS di tabel `wa_numbers`).

## Batasan
- Pemulihan akun tidak ada (tanpa email perlu Edge Function).
- Privasi online/terakhir dilihat/foto hanya diterapkan di tampilan; privasi pesan dan status ditegakkan RLS.
- Auto-Bot `@admin_gochat` berjalan di klien (kartu tidak tersimpan). GIF lewat URL. Stiker favorit per-browser. Link WhatsApp memakai `wa.me/?text=` tanpa nomor.


## Fitur v1.1 (di dalam chat)

- Header chat hanya berisi telepon, video call, dan tombol setelan (⋮).
- Menu ⋮: Info, Cari chat, Media/tautan/dok, Pesan sementara (24 jam, 7 hari, 90 hari), Senyapkan notifikasi, Tema obrolan (dibagi ke semua orang di chat itu), Ganti wallpaper (pribadi; semua chat atau satu chat), Sematkan chat, Kunci chat, Tambah ke daftar, Tambah pintasan, Ekspor obrolan, Bersihkan obrolan, Laporkan ke WhatsApp 08984813883, Blokir pengguna.
- Tekan lama pesan: Info (siapa yang sudah melihat, lengkap dengan waktu), Edit chat, Salin teks, Bagikan ke chat atau grup lain, Sematkan, Hapus untuk saya, Hapus untuk semua, Balas, dan reaksi.
- Foto, video, dan dokumen punya layar pratinjau dengan kolom keterangan sebelum dikirim.
- Tahan tombol kirim untuk menjadwalkan pesan. Pengiriman dijalankan oleh aplikasi yang sedang terbuka (tidak ada server yang mengirim saat aplikasi tertutup).
- Tombol mikrofon muncul saat kolom ketik kosong: tahan untuk merekam, geser ke kiri untuk membatalkan, lepas untuk mengirim.
- Migrasi: jalankan ulang `schema.sql` (aman diulang) untuk tabel baru `chat_settings`, `message_reads`, `hidden_msgs`, `scheduled`, kolom `messages.expires_at` / `edited`, dan fungsi `edit_message`, `purge_expired`.

Status pengujian v1.1: aturan RLS dan fungsi tabel baru diuji di PostgreSQL lokal dan di mesin Node. Tampilan dan interaksi di browser (tekan lama, geser untuk batal, rekam suara) belum diuji di perangkat sungguhan.


## Catatan pembaruan 1.2.5

Identitas visual, nama aplikasi, tema biru, manifest, ikon, dan gambar preview telah diperbarui menggunakan logo GramChat yang diberikan. Skema database lama sengaja dipertahankan. Fitur Owner/Admin baru, akun resmi, verifikasi berwarna, komunitas/saluran lanjutan, dan Hybrid Storage belum boleh dianggap aktif hanya dari pembaruan tampilan ini; fitur tersebut memerlukan migrasi SQL non-destruktif, kebijakan RLS, Edge Functions/Cron, serta pengujian pada proyek Supabase yang sebenarnya. Akun Owner harus diprovisikan melalui Supabase Auth/backend aman; password awal tidak ditanam di frontend atau repository.
