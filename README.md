# UangAing - Pencatatan Keuangan Pribadi

UangAing adalah aplikasi web sederhana untuk mencatat pemasukan dan pengeluaran keuangan pribadi sehari-hari. Dibuat dengan antarmuka yang bersih dan mudah digunakan, aplikasi ini membantu melacak kondisi keuangan dengan cepat dan praktis.

## Fitur Utama

- **Pencatatan Cepat**: Catat pemasukan dan pengeluaran hanya dengan beberapa klik.
- **Kategori Beragam**: Kelompokkan transaksi berdasarkan kategori (Makanan, Transportasi, Hiburan, dll).
- **Metode Pembayaran**: Lacak uang yang keluar/masuk dari berbagai sumber (Tunai, E-Wallet, Rekening Bank).
- **Ringkasan & Laporan**: Lihat visualisasi saldo, total pemasukan, dan pengeluaran bulanan melalui grafik yang interaktif.
- **Peringatan Anggaran**: Setel batas pengeluaran bulanan agar tidak boncos.
- **Transaksi Berulang**: Atur transaksi otomatis untuk tagihan rutin (seperti langganan Netflix, Spotify, dll).
- **Riwayat Transaksi**: Lihat kembali seluruh riwayat transaksi dengan mudah.

## Tech Stack

Aplikasi ini dibangun menggunakan teknologi modern:

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animasi**: [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Charts**: [Recharts](https://recharts.org/)
- **Database & Auth**: [Supabase](https://supabase.com/)

## Cara Menjalankan di Lokal

1. Clone repository ini:
   ```bash
   git clone https://github.com/username/uangaing.git
   cd uangaing
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Atur environment variables. Buat file `.env.local` di root folder dan isi dengan kredensial Supabase kamu:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. Jalankan development server:
   ```bash
   npm run dev
   ```

5. Buka [http://localhost:3000](http://localhost:3000) di browser untuk melihat hasilnya.

## Progressive Web App (PWA)
UangAing juga mendukung PWA, sehingga kamu bisa menginstalnya langsung ke home screen smartphone (Android/iOS) dan menggunakannya layaknya aplikasi native.

---
Dibuat untuk memudahkan pencatatan keuangan agar lebih sadar akan pengeluaran harian.
