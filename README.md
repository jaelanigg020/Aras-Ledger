# Ara's Ledger - Aplikasi Pengelola Keuangan

Aplikasi web modern berbasis Single Page Application (SPA) untuk mencatat pemasukan, pengeluaran, serta dilengkapi sistem registrasi dan login.

## Fitur Utama
1. **Sistem Autentikasi**: Registrasi akun baru & Login terintegrasi menggunakan `localStorage`.
2. **Dashboard Finansial**: Statistik saldo aktif, total pemasukan, dan total pengeluaran.
3. **Pencatatan Transaksi**: Formulir dinamis untuk menambah transaksi dengan kategori khusus.
4. **Visualisasi Data**: Grafik interaktif lingkaran (Doughnut Chart) menggunakan Chart.js.
5. **Manajemen Riwayat**: Pencarian keterangan transaksi, filter jenis transaksi, dan tombol hapus data.
6. **Desain Premium**: Dark mode glassmorphism responsif yang indah di mobile maupun desktop.

---

## Cara Menjalankan Aplikasi

Anda dapat menggunakan salah satu dari dua cara berikut untuk menjalankan aplikasi ini:

### Cara 1: Buka Langsung (Paling Cepat & Mudah)
1. Buka folder `pemograman 1` di File Explorer Anda.
2. Klik ganda (double-click) pada berkas **`index.html`**.
3. Aplikasi akan langsung terbuka di browser Anda (Chrome, Edge, Firefox, dll) dan siap digunakan!

### Cara 2: Menggunakan Development Server (Rekomendasi / Profesional)
Jika Anda memiliki Node.js terinstal di komputer Anda:
1. Buka terminal/command prompt di direktori proyek ini.
2. Jalankan perintah berikut untuk menginstal server pengembangan ringan (Vite):
   ```bash
   npm install
   ```
3. Setelah instalasi selesai, jalankan server pengembangan:
   ```bash
   npm run dev
   ```
4. Buka alamat URL lokal yang ditampilkan di terminal Anda (biasanya `http://localhost:5173`) di browser.
