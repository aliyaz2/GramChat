# GramChat Messenger v1.2.6 — merged app + Supabase database

## Susunan
- Tampilan, aplikasi, dan aset diambil dari ZIP utama GramChat.
- SQL database diambil dari ZIP kedua, di folder `database/`.
- Modul demo terpisah tidak disertakan.

## Supabase
Project URL: `https://ajthvhycqpdbajckgsgj.supabase.co`
Publishable Key sudah terpasang di `index.html`.

## Menjaga akun dan data lama
Paket ini tidak menghapus akun Supabase Auth atau mengosongkan tabel.
Gunakan project Supabase yang sama. Jangan membuat project baru, menghapus project, atau menjalankan perintah reset.
Untuk project yang sudah berisi akun, jalankan hanya migrasi yang belum pernah diterapkan:
1. `database/migration_v1_2_5.sql`
2. `database/migration_username_case_fix.sql`
3. `database/migration_call_history.sql`

`database/schema.sql` adalah referensi struktur untuk instalasi baru, bukan skrip untuk mengganti atau mereset database yang sudah berjalan. Jangan menjalankan migrasi berulang kali jika sudah diterapkan.

## Deploy
Ekstrak ZIP dan deploy isi folder yang berisi `index.html` ke Vercel. Pertahankan project Supabase yang sama agar akun sebelumnya tetap dapat masuk.

## Verifikasi
Struktur ZIP dan berkas aplikasi sudah diperiksa. Koneksi live ke project Supabase serta seluruh fitur belum dapat diuji dari lingkungan ini; pengujian harus dilakukan setelah migrasi yang diperlukan diterapkan.
