/**
 * SIPANDA LEBAK - PRODUCTION BACKEND SERVER & CENTRAL DATABASE API
 * Sistem Informasi Presensi dan Agenda Pegawai Dinas Pendidikan Kabupaten Lebak
 * Dikembangkan oleh: Zulfian Yusmana
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'data', 'sipanda_production.json');
const UPLOADS_DIR = path.join(__dirname, 'data', 'uploads');

fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function hashPassword(pwd) {
  return crypto.createHash('sha256').update('SIPANDA_LEBAK_SALT_2026:' + pwd).digest('hex');
}

const DEFAULT_PRODUCTION_DB = {
  meta: {
    appName: 'SIPANDA LEBAK',
    version: '1.0.0-PRODUCTION',
    mode: 'PRODUCTION',
    developer: 'Zulfian Yusmana',
    instansi: 'DINAS PENDIDIKAN KABUPATEN LEBAK'
  },
  settings: {
    instansi: 'PEMERINTAH KABUPATEN LEBAK\nDINAS PENDIDIKAN',
    tahunAnggaran: '2026',
    jamMasuk: '07:30',
    jamPulang: '15:30',
    toleransiMenit: 15,
    radiusMeter: 150,
    validasiRadiusAktif: true,
    hariKerja: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
    kepalaDinasNama: 'Hari Setiono, S.Pd., M.Si.',
    kepalaDinasNip: '19700514 199802 1 002',
    kepalaDinasPangkat: 'Pembina Utama Muda (IV/c)'
  },
  announcements: [
    {
      id: 'ANN-PROD-001',
      title: 'Aktivasi Sistem Presensi Digital SIPANDA LEBAK',
      body: 'Seluruh Kepala Sekolah, Guru, Tenaga Teknis, dan Tenaga Honorer di lingkungan Dinas Pendidikan Kabupaten Lebak wajib melakukan presensi masuk dan pulang serta mengisi Laporan Agenda Harian melalui SIPANDA LEBAK.',
      date: new Date().toISOString().slice(0, 10),
      author: 'Super Admin Dinas Pendidikan'
    }
  ],
  admins: [
    {
      id: 'ADM-001',
      username: 'superadmin',
      passwordHash: hashPassword('LebakSuper2026!'),
      nama: 'Administrator Utama Dinas Pendidikan',
      role: 'Super Admin',
      wilayah: 'Kabupaten Lebak',
      active: true
    },
    {
      id: 'ADM-002',
      username: 'admindikbud',
      passwordHash: hashPassword('DikbudLebak2026!'),
      nama: 'Admin Bidang PTK Dinas Pendidikan',
      role: 'Admin Dinas Pendidikan',
      wilayah: 'Kabupaten Lebak',
      active: true
    },
    {
      id: 'ADM-003',
      username: 'korwilcilograng',
      passwordHash: hashPassword('KorwilCilograng2026!'),
      nama: 'Admin Korwil Pendidikan Kec. Cilograng',
      role: 'Admin Korwil',
      wilayah: 'Kecamatan Cilograng',
      active: true
    }
  ],
  employees: [
    {
      id: 'EMP-001',
      nama: 'Zulfian Yusmana, S.Pd., M.Pd.',
      nip: '197909222005011006',
      ttl: 'Lebak, 22 September 1979',
      jabatan: 'Kepala Sekolah',
      statusKepegawaian: 'PNS',
      unitKerja: 'Korwil Pendidikan Kec. Cilograng',
      kecamatan: 'Cilograng',
      sekolah: 'SDN 1 Girimukti',
      alamat: 'Jl. Raya Cilograng - Bayah, Kec. Cilograng, Kab. Lebak',
      noHp: '081288990011',
      email: 'zulfian.yusmana@disdik.lebakkab.go.id',
      username: '197909222005011006',
      passwordHash: hashPassword('123456'),
      active: true,
      schoolLat: -6.9682,
      schoolLng: 106.3118
    }
  ],
  attendances: [],
  agendas: [],
  auditLogs: [
    {
      id: 'LOG-INIT',
      timestamp: new Date().toISOString(),
      actor: 'SYSTEM',
      action: 'Inisialisasi Database Produksi SIPANDA LEBAK v1.0.0'
    }
  ]
};

function readDB() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_PRODUCTION_DB, null, 2), 'utf8');
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function saveBase64Photo(base64Str, prefix) {
  if (!base64Str || !base64Str.startsWith('data:image')) return base64Str || '';
  const matches = base64Str.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
  if (!matches) return base64Str;
  const ext = matches[1] === 'jpeg' ? 'jpg' : matches[1];
  const fileName = `${prefix}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
  const filePath = path.join(UPLOADS_DIR, fileName);
  fs.writeFileSync(filePath, Buffer.from(matches[2], 'base64'));
  return `/uploads/${fileName}`;
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(payload));
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json'
};

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    return res.end();
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = parsedUrl.pathname;

  // API Endpoints
  if (pathname === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true, serverTime: new Date().toISOString(), mode: 'PRODUCTION' });
  }

  if (pathname === '/api/state' && req.method === 'GET') {
    const db = readDB();
    return sendJson(res, 200, {
      ok: true,
      serverTime: new Date().toISOString(),
      settings: db.settings,
      announcements: db.announcements,
      employees: db.employees.map(({ passwordHash, ...rest }) => rest),
      attendances: db.attendances,
      agendas: db.agendas,
      auditLogs: db.auditLogs.slice(0, 100)
    });
  }

  if (pathname === '/api/login/user' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => (body += chunk));
    req.on('end', () => {
      try {
        const { username, password } = JSON.parse(body || '{}');
        const db = readDB();
        const emp = db.employees.find(
          e => (e.username === username || e.nip === username) && e.passwordHash === hashPassword(password)
        );
        if (!emp) return sendJson(res, 401, { ok: false, message: 'Username/NIP/NIK atau Password salah.' });
        if (!emp.active) return sendJson(res, 403, { ok: false, message: 'Akun Anda dinonaktifkan oleh Admin Dinas.' });
        const { passwordHash, ...safeEmp } = emp;
        return sendJson(res, 200, {
          ok: true,
          user: safeEmp,
          settings: db.settings,
          announcements: db.announcements,
          serverTime: new Date().toISOString()
        });
      } catch (e) {
        return sendJson(res, 400, { ok: false, message: 'Format permintaan tidak valid.' });
      }
    });
    return;
  }

  if (pathname === '/api/login/admin' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => (body += chunk));
    req.on('end', () => {
      try {
        const { username, password, role } = JSON.parse(body || '{}');
        const db = readDB();
        const adm = db.admins.find(
          a => a.username === username && a.passwordHash === hashPassword(password) && (!role || a.role === role)
        );
        if (!adm) return sendJson(res, 401, { ok: false, message: 'Kredensial Admin tidak valid atau peran tidak sesuai.' });
        if (!adm.active) return sendJson(res, 403, { ok: false, message: 'Akun Admin tidak aktif.' });
        db.auditLogs.unshift({
          id: 'LOG-' + Date.now(),
          timestamp: new Date().toISOString(),
          actor: adm.nama,
          action: `Login ke Aplikasi Server/Admin (${adm.role})`
        });
        writeDB(db);
        const { passwordHash, ...safeAdm } = adm;
        return sendJson(res, 200, { ok: true, admin: safeAdm });
      } catch (e) {
        return sendJson(res, 400, { ok: false, message: 'Format permintaan tidak valid.' });
      }
    });
    return;
  }

  if (pathname === '/api/sync' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => (body += chunk));
    req.on('end', () => {
      try {
        const { attendances = [], agendas = [] } = JSON.parse(body || '{}');
        const db = readDB();
        const serverReceivedAt = new Date().toISOString();
        let syncedAtt = 0;
        let syncedAgd = 0;

        for (const item of attendances) {
          if (!db.attendances.some(existing => existing.id === item.id)) {
            const storedPhoto = saveBase64Photo(item.foto, 'selfie');
            db.attendances.unshift({
              ...item,
              foto: storedPhoto,
              syncStatus: 'Tersinkronisasi',
              serverReceivedAt
            });
            syncedAtt++;
          }
        }

        for (const item of agendas) {
          if (!db.agendas.some(existing => existing.id === item.id)) {
            const storedDoc = saveBase64Photo(item.foto, 'agenda');
            db.agendas.unshift({
              ...item,
              foto: storedDoc,
              syncStatus: 'Tersinkronisasi',
              serverReceivedAt
            });
            syncedAgd++;
          }
        }

        writeDB(db);
        return sendJson(res, 200, {
          ok: true,
          syncedAttendances: syncedAtt,
          syncedAgendas: syncedAgd,
          serverReceivedAt
        });
      } catch (e) {
        return sendJson(res, 500, { ok: false, message: 'Gagal memproses sinkronisasi: ' + e.message });
      }
    });
    return;
  }

  if (pathname === '/api/employees' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => (body += chunk));
    req.on('end', () => {
      try {
        const payload = JSON.parse(body || '{}');
        const db = readDB();
        const idx = db.employees.findIndex(e => e.id === payload.id);
        if (idx >= 0) {
          const existing = db.employees[idx];
          db.employees[idx] = {
            ...existing,
            ...payload,
            passwordHash: payload.newPassword ? hashPassword(payload.newPassword) : existing.passwordHash
          };
          delete db.employees[idx].newPassword;
        } else {
          const newEmp = {
            ...payload,
            id: payload.id || 'EMP-' + Date.now(),
            passwordHash: hashPassword(payload.newPassword || '123456'),
            active: payload.active !== undefined ? payload.active : true
          };
          delete newEmp.newPassword;
          db.employees.unshift(newEmp);
        }
        db.auditLogs.unshift({
          id: 'LOG-' + Date.now(),
          timestamp: new Date().toISOString(),
          actor: payload.actor || 'Admin',
          action: `Menyimpan data pegawai: ${payload.nama} (${payload.nip})`
        });
        writeDB(db);
        return sendJson(res, 200, { ok: true });
      } catch (e) {
        return sendJson(res, 400, { ok: false, message: e.message });
      }
    });
    return;
  }

  if (pathname.startsWith('/api/employees/') && req.method === 'DELETE') {
    const id = pathname.split('/').pop();
    const db = readDB();
    db.employees = db.employees.filter(e => e.id !== id);
    db.auditLogs.unshift({
      id: 'LOG-' + Date.now(),
      timestamp: new Date().toISOString(),
      actor: 'Admin',
      action: `Menghapus akun pegawai ID: ${id}`
    });
    writeDB(db);
    return sendJson(res, 200, { ok: true });
  }

  if (pathname === '/api/settings' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => (body += chunk));
    req.on('end', () => {
      try {
        const { settings, announcement, actor } = JSON.parse(body || '{}');
        const db = readDB();
        if (settings) db.settings = { ...db.settings, ...settings };
        if (announcement && announcement.title) {
          db.announcements.unshift({
            id: 'ANN-' + Date.now(),
            title: announcement.title,
            body: announcement.body,
            date: new Date().toISOString().slice(0, 10),
            author: actor || 'Admin Dinas Pendidikan'
          });
        }
        db.auditLogs.unshift({
          id: 'LOG-' + Date.now(),
          timestamp: new Date().toISOString(),
          actor: actor || 'Admin',
          action: announcement ? `Menerbitkan pengumuman: ${announcement.title}` : 'Memperbarui pengaturan sistem SIPANDA LEBAK'
        });
        writeDB(db);
        return sendJson(res, 200, { ok: true, settings: db.settings, announcements: db.announcements });
      } catch (e) {
        return sendJson(res, 400, { ok: false, message: e.message });
      }
    });
    return;
  }

  if (pathname === '/api/backup' && req.method === 'GET') {
    const db = readDB();
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="BACKUP_SIPANDA_LEBAK_${new Date().toISOString().slice(0,10)}.json"`
    });
    return res.end(JSON.stringify(db, null, 2));
  }

  // Serve uploaded photos
  if (pathname.startsWith('/uploads/')) {
    const safeName = path.basename(pathname);
    const filePath = path.join(UPLOADS_DIR, safeName);
    if (fs.existsSync(filePath)) {
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      return fs.createReadStream(filePath).pipe(res);
    }
  }

  // Serve Static Frontend Applications
  let staticRel = pathname === '/' ? '/index.html' : pathname;
  if (pathname === '/user') staticRel = '/aplikasi-user/index.html';
  if (pathname === '/admin') staticRel = '/aplikasi-admin/index.html';

  const filePath = path.join(__dirname, staticRel);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    return fs.createReadStream(filePath).pipe(res);
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('404 - Halaman tidak ditemukan pada Server SIPANDA LEBAK');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('===============================================================');
  console.log('  SIPANDA LEBAK - SERVER PRODUKSI AKTIF');
  console.log('  Dinas Pendidikan Kabupaten Lebak | Dev: Zulfian Yusmana');
  console.log(`  Portal Utama     : http://localhost:${PORT}/`);
  console.log(`  Aplikasi User    : http://localhost:${PORT}/user`);
  console.log(`  Aplikasi Admin   : http://localhost:${PORT}/admin`);
  console.log('===============================================================');
});
