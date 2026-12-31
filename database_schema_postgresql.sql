-- ============================================================================
-- SKEMA DATABASE PRODUKSI (POSTGRESQL / SUPABASE)
-- SIPANDA LEBAK - Sistem Informasi Presensi dan Agenda Pegawai
-- Dinas Pendidikan Kabupaten Lebak
-- Dikembangkan oleh: Zulfian Yusmana
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS satuan_pendidikan (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    npsn VARCHAR(16) UNIQUE NOT NULL,
    nama_sekolah VARCHAR(150) NOT NULL,
    jenjang VARCHAR(20) NOT NULL,
    kecamatan VARCHAR(80) NOT NULL,
    korwil VARCHAR(100) NOT NULL,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    radius_meter INTEGER DEFAULT 150,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pegawai (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nip_nik VARCHAR(30) UNIQUE NOT NULL,
    nama_lengkap VARCHAR(150) NOT NULL,
    tempat_tanggal_lahir VARCHAR(100),
    jabatan VARCHAR(60) NOT NULL,
    status_kepegawaian VARCHAR(40) NOT NULL,
    unit_kerja VARCHAR(120) NOT NULL,
    kecamatan VARCHAR(80) NOT NULL,
    satuan_pendidikan_id UUID REFERENCES satuan_pendidikan(id) ON DELETE SET NULL,
    nama_sekolah VARCHAR(150) NOT NULL,
    alamat TEXT,
    no_hp VARCHAR(25),
    email VARCHAR(120),
    username VARCHAR(60) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    foto_profil_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(60) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    nama_lengkap VARCHAR(150) NOT NULL,
    role VARCHAR(40) NOT NULL CHECK (role IN ('Super Admin', 'Admin Dinas Pendidikan', 'Admin Korwil', 'Operator Satuan Pendidikan')),
    wilayah_kerja VARCHAR(120),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS absensi (
    id VARCHAR(64) PRIMARY KEY, -- UUID/ID Transaksi Unik dari Client untuk mencegah duplikasi offline sync
    pegawai_id UUID REFERENCES pegawai(id) ON DELETE CASCADE,
    nip_nik VARCHAR(30) NOT NULL,
    nama_pegawai VARCHAR(150) NOT NULL,
    jabatan VARCHAR(60) NOT NULL,
    unit_kerja VARCHAR(120) NOT NULL,
    nama_sekolah VARCHAR(150) NOT NULL,
    kecamatan VARCHAR(80) NOT NULL,
    tanggal_absensi DATE NOT NULL,
    jam_absensi TIME NOT NULL,
    device_timestamp TIMESTAMPTZ NOT NULL,
    server_received_at TIMESTAMPTZ DEFAULT NOW(),
    jenis_absensi VARCHAR(20) NOT NULL CHECK (jenis_absensi IN ('Masuk', 'Pulang')),
    foto_selfie_url TEXT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    alamat_lokasi TEXT,
    status_gps VARCHAR(80),
    status_kehadiran VARCHAR(40),
    status_sinkronisasi VARCHAR(40) DEFAULT 'Tersinkronisasi',
    keterangan TEXT
);

CREATE TABLE IF NOT EXISTS agenda_harian (
    id VARCHAR(64) PRIMARY KEY,
    pegawai_id UUID REFERENCES pegawai(id) ON DELETE CASCADE,
    nip_nik VARCHAR(30) NOT NULL,
    nama_pegawai VARCHAR(150) NOT NULL,
    jabatan VARCHAR(60) NOT NULL,
    unit_kerja VARCHAR(120) NOT NULL,
    nama_sekolah VARCHAR(150) NOT NULL,
    kecamatan VARCHAR(80) NOT NULL,
    tanggal_kegiatan DATE NOT NULL,
    waktu_kegiatan VARCHAR(40) NOT NULL,
    tempat_kegiatan VARCHAR(120) NOT NULL,
    judul_agenda VARCHAR(200) NOT NULL,
    uraian_kegiatan TEXT NOT NULL,
    hasil_kegiatan TEXT NOT NULL,
    dokumentasi_foto_url TEXT,
    device_timestamp TIMESTAMPTZ NOT NULL,
    server_received_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGSERIAL PRIMARY KEY,
    actor VARCHAR(150) NOT NULL,
    action TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
