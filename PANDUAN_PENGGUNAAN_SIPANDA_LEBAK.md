# BUKU PANDUAN PENGGUNAAN & INSTALASI PRODUKSI
## SIPANDA LEBAK
**(Sistem Informasi Presensi dan Agenda Pegawai Dinas Pendidikan Kabupaten Lebak)**
*"Presensi Digital, Disiplin Kerja, Pelayanan Pendidikan Berkualitas."*

**Dikembangkan oleh:** Zulfian Yusmana  
**Instansi:** Pemerintah Kabupaten Lebak — Dinas Pendidikan

---

## 1. STRUKTUR PAKET RILIS PRODUKSI
Di dalam paket file ZIP ini terdapat komponen sistem lengkap yang siap dipasang di server maupun digunakan langsung:
1. **`server.js`** — Server Backend Produksi & API Terpusat (Node.js tanpa dependensi eksternal, otomatis menyimpan database JSON produksi & file foto selfie di folder `data/`).
2. **`index.html`** — Halaman Portal Utama pemilihan Aplikasi User atau Aplikasi Server/Admin.
3. **`aplikasi-user/`** — Aplikasi Mandiri User / Satuan Pendidikan (PWA Mobile & Web) untuk Kepala Sekolah, Guru, Tenaga Teknis, dan Tenaga Honorer.
4. **`aplikasi-admin/`** — Aplikasi Mandiri Server / Admin untuk Super Admin, Admin Dinas Pendidikan, Admin Korwil, dan Operator Satuan Pendidikan.
5. **`database_schema_postgresql.sql`** — Skema SQL siap pakai apabila instansi ingin bermigrasi ke PostgreSQL atau Supabase.
6. **`PANDUAN_PENGGUNAAN_SIPANDA_LEBAK.md` & `PANDUAN_PENGGUNAAN_SIPANDA_LEBAK.html`** — Dokumentasi panduan lengkap untuk Admin dan Pegawai.

---

## 2. CARA MENJALANKAN & INSTALASI SERVER PRODUKSI
### A. Menjalankan Melalui Server Node.js (Direkomendasikan untuk Produksi Multi-Perangkat)
1. Pastikan **Node.js (versi 18 atau terbaru)** sudah terpasang di komputer server / VPS / cloud.
2. Ekstrak file ZIP ini ke folder server (misalnya `C:\sipanda-lebak` atau `/var/www/sipanda-lebak`).
3. Buka Terminal / Command Prompt di dalam folder tersebut, lalu jalankan perintah:
   ```bash
   node server.js
   ```
4. Sistem akan aktif secara otomatis pada alamat:
   - **Portal Terpadu:** `http://localhost:3000/`
   - **Aplikasi User / Pegawai:** `http://localhost:3000/user`
   - **Aplikasi Server / Admin:** `http://localhost:3000/admin`
5. Agar dapat diakses dari HP Android/iPhone pegawai melalui internet, hubungkan server dengan domain resmi instansi (misalnya `sipanda.disdik.lebakkab.go.id`) menggunakan Nginx/Cloudflare Tunnel dengan HTTPS (wajib HTTPS agar kamera selfie & GPS HP diizinkan oleh browser).

### B. Menjalankan Secara Langsung (Standalone Browser / Lokal)
Anda juga dapat langsung membuka `aplikasi-user/index.html` dan `aplikasi-admin/index.html` di browser modern (Google Chrome / Edge / Safari). Kedua aplikasi otomatis terhubung melalui database lokal terpusat (`SIPANDA_LEBAK_PROD_DB_V1`) dan `BroadcastChannel`.

---

## 3. KREDENSIAL AWAL SISTEM (HARAP SEGERA GANTI PASSWORD SETELAH LOGIN)
### A. Akun Aplikasi Server / Admin (`aplikasi-admin`)
| Level Hak Akses (Role) | Username | Password Awal | Kewenangan |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `superadmin` | `LebakSuper2026!` | Kontrol penuh seluruh sistem, pegawai, pengaturan & backup |
| **Admin Dinas Pendidikan** | `admindikbud` | `DikbudLebak2026!` | Monitoring kabupaten, data pegawai & laporan resmi |
| **Admin Korwil** | `korwilcilograng` | `KorwilCilograng2026!` | Monitoring & rekapitulasi wilayah kecamatan/korwil |
| **Operator Satuan Pendidikan** | `operatorsekolah` | `Operator2026!` | Pengelolaan data pegawai satuan pendidikan |

### B. Akun Awal Pegawai (`aplikasi-user`)
- **Username / NIP:** `197909222005011006`
- **Password Awal:** `123456`
- *(Admin dapat menambahkan seluruh Kepala Sekolah, Guru, Tenaga Teknis, dan Tenaga Honorer melalui menu **Data Pegawai -> Import Excel**).*

---

## 4. PANDUAN PENGGUNAAN APLIKASI USER / SATUAN PENDIDIKAN
1. **Login Pegawai:** Buka Aplikasi User di HP Android/iPhone atau komputer, masukkan **Username / NIP / NIK** dan **Password**, lalu tekan **MASUK KE APLIKASI**.
2. **Absensi Masuk & Pulang:**
   - Pada Dashboard Utama, tekan tombol **ABSENSI MASUK** (saat datang) atau **ABSENSI PULANG** (saat pulang).
   - Izinkan akses **Kamera** dan **Lokasi (GPS)** saat diminta oleh browser HP.
   - Arahkan wajah ke kamera lalu tekan **AMBIL FOTO SELFIE**. Sistem otomatis membubuhkan watermark nama, waktu, dan koordinat GPS pada foto.
   - Periksa titik peta lokasi GPS dan status validasi radius sekolah.
   - Tekan **KIRIM ABSENSI**.
3. **Mode Offline-First (Tanpa Sinyal Internet):**
   - Jika HP berada di area blank-spot/tanpa sinyal, pegawai tetap dapat melakukan absensi selfie + GPS dan mengisi agenda harian.
   - Data tersimpan aman di perangkat dengan status **Menunggu Sinkronisasi** dan otomatis terkirim ke Server/Admin begitu internet kembali aktif tanpa duplikasi data.
4. **Laporan Agenda Harian:**
   - Tekan tombol **LAPORAN AGENDA HARIAN**, isi waktu, tempat, pilih jenis kegiatan atau ketik uraian kegiatan serta hasil/output, unggah foto dokumentasi bila ada, lalu tekan **SIMPAN LAPORAN**.
5. **Riwayat Kehadiran & Profil Saya:**
   - Gunakan menu **RIWAYAT KEHADIRAN** untuk memfilter log presensi dan agenda berdasarkan bulan atau tanggal tertentu.

---

## 5. PANDUAN PENGGUNAAN APLIKASI SERVER / ADMIN
1. **Dashboard Real-Time:** Memantau jumlah total pegawai, kehadiran hari ini, pegawai belum absen, keterlambatan, serta grafik kehadiran harian/mingguan.
2. **Manajemen Data Pegawai (CRUD & Import Excel):**
   - Klik **+ Tambah Pegawai** untuk menambah akun satuan, atau klik **Import Excel (.xlsx)** dengan kolom: `Nama_Lengkap`, `NIP_NIK`, `Jabatan`, `Status`, `Satuan_Pendidikan`, `Kecamatan`, `Unit_Kerja`, `No_HP`, `Password`.
   - Admin dapat menonaktifkan akun pegawai atau mereset password kapan saja.
3. **Monitoring Absensi & Agenda Real-Time:**
   - Setiap absensi masuk/pulang dari Aplikasi User langsung muncul pada tabel monitoring lengkap dengan tombol klik **Foto Selfie** dan tautan **Lokasi Google Maps**.
4. **Cetak Laporan Bulanan Resmi Dinas Pendidikan:**
   - Buka menu **Laporan Bulanan Resmi**, pilih salah satu dari **12 format laporan** (Bulanan, Kepala Sekolah, Guru, Tenaga Teknis, Tenaga Honorer, per Sekolah, per Kecamatan, dll.), pilih Bulan dan Tahun, lalu klik **TAMPILKAN LAPORAN**.
   - Klik **CETAK LAPORAN / DOWNLOAD PDF** untuk mencetak dokumen berkop resmi **PEMERINTAH KABUPATEN LEBAK — DINAS PENDIDIKAN** lengkap dengan tanda tangan Kepala Dinas, atau klik **DOWNLOAD EXCEL**.
5. **Pengaturan & Kontrol Aplikasi User:**
   - Pada menu **Pengaturan & Kontrol**, Admin dapat mengubah Jam Masuk, Jam Pulang, Toleransi Keterlambatan (menit), Radius GPS Sekolah (meter), Nama/NIP Kepala Dinas, serta mengirim **Pengumuman** yang langsung tampil di layar HP seluruh pegawai.
