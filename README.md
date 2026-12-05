# FinTrack — Personal Finance Management

<div align="center">
  <p>A fast, private personal finance dashboard built to track cash flow, enforce category spending guardrails, and keep your financial records under your control.</p>

  <img src="https://img.shields.io/badge/Next.js-16.5-black?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19.2-blue?style=for-the-badge&logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-v4-38bdf8?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Express-4.21-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" alt="Firebase" />
  <img src="https://img.shields.io/badge/React%20Query-v5-FF4154?style=for-the-badge&logo=react-query&logoColor=white" alt="React Query" />
  <img src="https://img.shields.io/badge/pnpm-workspaces-F69220?style=for-the-badge&logo=pnpm&logoColor=white" alt="pnpm" />
</div>

---

## Overview

**FinTrack** adalah aplikasi manajemen keuangan pribadi berbasis **pnpm Monorepo** (Next.js App Router + Express.js + Firebase). Dirancang untuk pencatatan transaksi harian tanpa akses kredensial perbankan, pemantauan batas anggaran per kategori, serta analitik arus kas multi-bulan yang responsif di desktop maupun ponsel.

---

## Fitur Utama

- **Dashboard Arus Kas** — Ringkasan saldo, pemasukan, pengeluaran, grafik perbandingan bulanan, dan distribusi kategori.
- **Manajemen Transaksi** — Tambah, edit, hapus, filter berdasarkan tipe/tanggal, pencarian instan, serta ekspor ke CSV kapan saja.
- **Batas Anggaran per Kategori** — Pantau pemakaian anggaran dengan indikator status bertahap (*aman*, *waspada*, *kritis*).
- **Analitik & Simulator** — Visualisasi tren multi-bulan (`3m / 6m / 12m`), kategori pengeluaran terbesar, dan simulator proyeksi tabungan.
- **Multi-Mata Uang & Bilingual** — Dukungan `IDR`, `USD`, `EUR`, `GBP`, `JPY`, `SGD` serta antarmuka Bahasa Indonesia & English.
- **PWA & Dark/Light Mode** — Siap dipasang di perangkat mobile dengan dukungan tema terang dan gelap pada area aplikasi.

---

## Tech Stack

| Layer | Teknologi |
| :--- | :--- |
| **Frontend (`apps/web`)** | Next.js 16.5 (App Router), React 19.2, TypeScript 5 (strict), Tailwind CSS v4, TanStack React Query v5, Chart.js v4, Firebase Client SDK v12, Sonner |
| **Backend (`apps/api`)** | Node.js, Express 4.21, Firebase Admin SDK v13, Cloud Firestore, `express-validator`, Helmet, CORS, `express-rate-limit`, Pino + Morgan |
| **Testing & Tooling** | Vitest, React Testing Library, Supertest, ESLint v9, pnpm Workspaces |

---

## Struktur Workspace

```text
Finance-Tracker/
├── apps/
│   ├── web/        # Aplikasi frontend Next.js (landing, auth, dashboard, PWA)
│   └── api/        # REST API Express + integrasi Firebase Admin / Firestore
├── package.json    # Skrip monorepo & workspace root
└── pnpm-workspace.yaml
```

---

## Cara Install & Menjalankan Lokal

### Prasyarat

- Node.js >= 18
- **pnpm** (`npm install -g pnpm`)
- Project Firebase dengan **Authentication** (Email/Password & Google) dan **Cloud Firestore** aktif

### 1. Clone & Install

```bash
git clone https://github.com/WahyutegarNugroho/Finance-Tracker.git
cd Finance-Tracker
pnpm install
```

### 2. Konfigurasi Environment

Salin template environment yang tersedia dan isi dengan kredensial Firebase project **development/lokal** Anda:

- **Backend:** salin `apps/api/.env.example` menjadi `apps/api/.env`
- **Frontend:** salin `apps/web/.env.example` menjadi `apps/web/.env.local`

*(Jangan pernah meng-commit file `.env` atau service account key ke repositori.)*

### 3. Seed Data Demo Lokal (Opsional)

Untuk mengisi data contoh pada lingkungan **development** lokal (atur `SEED_USER_EMAIL` dan `SEED_USER_PASSWORD` di `apps/api/.env` Anda):

```bash
pnpm seed
```

### 4. Jalankan Aplikasi

```bash
# Menjalankan API (port 5000) dan Web (port 3000) bersamaan
pnpm dev
```

Atau jalankan masing-masing workspace di terminal terpisah:

```bash
pnpm dev:api   # Backend API di http://localhost:5000
pnpm dev:web   # Frontend Web di http://localhost:3000
```

---

## Perintah Workspace

| Perintah | Fungsi |
| :--- | :--- |
| `pnpm dev` | Jalankan backend & frontend secara bersamaan |
| `pnpm dev:web` | Jalankan Next.js dev server (`apps/web`) |
| `pnpm dev:api` | Jalankan Express API dev server (`apps/api`) |
| `pnpm build` | Build production frontend (`next build`) |
| `pnpm test` | Jalankan test suite di semua workspace |
| `pnpm lint` | Jalankan ESLint di semua workspace |
| `pnpm --filter web type-check` | Cek tipe TypeScript strict di `apps/web` |
| `pnpm seed` | Isi data contoh ke Firestore (khusus lokal/dev) |

---

<div align="center">
  <p>© 2026 whtsn dev.</p>
</div>
