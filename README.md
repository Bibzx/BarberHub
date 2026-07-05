<p align="center">
  <img src="https://l.top4top.io/p_38380c8c60.png" alt="BarberHub Logo" width="220">
</p>

<h1 align="center">BarberHub</h1>

<p align="center">
  Sistem Manajemen Barbershop Berbasis Web & Mobile
</p>

<p align="center">
  Booking • Membership • Referral • Dashboard • Multi Barber
</p>

---

## 📖 Tentang Project

BarberHub adalah aplikasi manajemen barbershop berbasis Web dan Mobile yang membantu proses operasional barbershop mulai dari pengelolaan pelanggan, booking, barber, layanan, membership, hingga transaksi.

Versi saat ini merupakan prototype yang berfokus pada implementasi fitur dan antarmuka. Seluruh data masih menggunakan Browser Local Storage sehingga belum terhubung dengan database maupun backend server.

---

## ✨ Fitur

### 👤 Customer

- Registrasi & Login
- Edit Profil
- Booking Jadwal
- Pilih Barber
- Pilih Layanan
- Membership
- Referral Code
- Riwayat Booking
- Status Booking
- Notifikasi

### 💈 Barber

- Login
- Melihat Jadwal
- Mengubah Status Booking
- Riwayat Pelanggan

### 🛠️ Admin

- Dashboard
- Manajemen Customer
- Manajemen Barber
- Manajemen Layanan
- Manajemen Booking
- Manajemen Membership
- Manajemen Promo & Referral
- Laporan

---

## 🛠️ Tech Stack

- HTML
- CSS
- TypeScript
- Vite
- Node.js
- Capacitor
- Local Storage

---

## 📂 Struktur Project

```text
BarberHub/
├── android/              # Project Android (Capacitor)
├── assets/               # Asset aplikasi
├── public/               # File publik
├── src/                  # Source code utama
├── .env.example          # Contoh environment
├── capacitor.config.ts   # Konfigurasi Capacitor
├── index.html            # Entry HTML
├── package.json          # Dependency dan script
├── tsconfig.json         # Konfigurasi TypeScript
├── vite.config.ts        # Konfigurasi Vite
└── README.md             # Dokumentasi project
```

---

## 🚀 Instalasi

Clone repository

```bash
git clone <repository-url>
```

Masuk ke folder project

```bash
cd BarberHub
```

Install dependency

```bash
npm install
```

Jalankan aplikasi

```bash
npm run dev
```

---

## 💾 Penyimpanan Data

Saat ini BarberHub masih menggunakan Browser Local Storage sebagai media penyimpanan data.

Data yang disimpan meliputi:

- User
- Barber
- Booking
- Layanan
- Membership
- Referral
- Promo
- Riwayat Transaksi

---

## ⚠️ Keterbatasan

Karena masih menggunakan Local Storage, aplikasi memiliki beberapa keterbatasan:

- Data hanya tersimpan pada browser yang digunakan.
- Data akan hilang jika cache atau Local Storage dihapus.
- Belum dapat diakses dari perangkat lain.
- Belum mendukung sinkronisasi data secara real-time.
- Belum menggunakan autentikasi berbasis backend.

---

## 🚧 Pengembangan Selanjutnya

Beberapa pengembangan yang masih diperlukan agar aplikasi siap digunakan pada lingkungan produksi:

- Integrasi MySQL atau PostgreSQL
- REST API menggunakan Node.js
- Autentikasi JWT
- Penyimpanan data pada database
- Upload foto profil dan portofolio barber
- Integrasi pembayaran online
- Notifikasi real-time
- Deploy ke cloud
- Backup database
- Logging dan monitoring

---

## 📌 Status Project

> Prototype / Development

Aplikasi masih dalam tahap pengembangan dan menggunakan Browser Local Storage sebagai penyimpanan data. Implementasi backend dan database masih diperlukan agar data dapat tersimpan secara permanen, aman, serta dapat diakses dari berbagai perangkat secara bersamaan.

---

<p align="center">
  Made with ❤️ for BarberHub
</p>
