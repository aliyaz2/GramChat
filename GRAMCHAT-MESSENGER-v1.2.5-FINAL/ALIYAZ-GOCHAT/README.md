# GramChat Messenger v1.2.5

Pembaruan langsung pada proyek chat yang sudah ada. Struktur file, layout dasar, autentikasi Supabase, fitur chat/grup/status/panggilan, dan schema lama dipertahankan.

## Perubahan pada paket ini
- Identitas tampilan GoChat diganti menjadi GramChat Messenger.
- Tema antarmuka biru, hitam, dan putih; warna hijau pada tema/aksen lama diganti.
- Profil disusun vertikal: foto di tengah, username, nama tampilan, bio, lalu ID.
- Nama tampilan dapat disunting (memerlukan migrasi kolom `display_name`).
- Riwayat panggilan dapat dihapus satu per satu atau seluruh riwayat yang melibatkan akun sendiri.
- Tombol ban akun tersedia pada profil pengguna untuk role Owner/Admin; server memeriksa izin `ban_users` bagi Admin.
- Ban sementara memakai waktu server Supabase dan berakhir otomatis berdasarkan `ends_at`; ban permanen dapat dicabut.
- Cache pesan lokal IndexedDB tetap dipertahankan.
- Logo dan metadata preview menggunakan aset logo yang diberikan.

## Langkah pemasangan
1. Backup database Supabase dan salinan proyek saat ini.
2. Jalankan `migration_v1_2_5.sql` pada SQL Editor Supabase. Migrasi bersifat tambahan; tidak menghapus tabel atau data lama.
3. Pastikan akun Owner/Admin dan izin Admin disetel melalui proses tepercaya. Untuk Admin yang boleh melakukan ban, Owner harus memberikan permission `ban_users` pada `gramchat_admin_permissions`.
4. Deploy seluruh isi folder proyek ke Vercel dengan HTTPS.
5. Ganti `__SITE_URL__` pada metadata canonical/Open Graph/Twitter dengan domain HTTPS GramChat yang sebenarnya.

## Catatan keamanan dan batas pengujian
- Jangan pernah memasukkan Supabase `service_role` key ke frontend.
- Akun Owner dan akun resmi GramChat harus diprovision secara tepercaya; jangan membuat password awal di frontend/repository.
- Pemeriksaan ban dilakukan melalui RPC Supabase saat boot dan melalui restrictive RLS gate untuk tabel inti yang tercantum dalam migrasi. Uji seluruh tabel tambahan/fitur ekstensi yang mungkin ada pada project Supabase sebelum produksi.
- Ban sementara berakhir otomatis karena fungsi memeriksa waktu server (`now()`); tidak memerlukan timer perangkat atau cron untuk membuka kembali akses.
- Penghapusan riwayat panggilan memerlukan policy DELETE yang ditambahkan migrasi.
- Fitur-fitur besar lain dari spesifikasi (komunitas/channel lengkap, avatar builder lengkap, backup lintas perangkat, dan server cleanup 24 jam) belum boleh dianggap selesai hanya dari paket ini.
- Paket diperiksa struktur ZIP dan sintaks JavaScript; koneksi Supabase live, RLS pada project milik pengguna, dan perilaku Vercel belum diuji di akun pengguna.
