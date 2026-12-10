# AgriTech — Empowering Farmers Through Digital Technology

**Status:** completed  
**Domain:** Sustainability & Green Tech  
**Progress:** 100%  

> **Live Frontend Demo (Vercel):** https://agritech-app-omega.vercel.app  
> **Live Backend API (Vercel):** https://agritech-api-six.vercel.app  
> **Live API Health Check:** https://agritech-api-six.vercel.app/api/health  

AgriTech is a full-stack **MERN (MongoDB Atlas, Express.js ES Modules, React 18 + Vite 6, Node.js)** smart farming platform that empowers farmers, field agronomists, and administrators with precision soil NPK analysis, live weather-aware irrigation schedules, crop lifecycle tracking, regional pest outbreak alerts, an agricultural marketplace with printable digital receipts, community consultation forums, and MongoDB Aggregation analytics.

---

## Key Capabilities & Innovations

- **Multi-Role Dashboards (RBAC):** Dedicated workspaces for **Farmers** (farm/crop CRUD, soil lab, weather, marketplace, bookings), **Field Experts / Agronomists** (soil report sign-off, pest IPM verification, verified forum answers), and **Admins** (user verification, inventory CRUD, booking fulfillment orchestration, analytics, and immutable audit logs).
- **Innovation #1 — Precision Agro-Advisory Engine:** Server-side agronomic calculator computing a **0–100 Soil Health Index**, exact **kg/acre Urea/DAP/MOP/Lime prescriptions**, **Weather-Aware Smart Irrigation Schedules** (up to 45% water savings), and **Crop ROI Projections**.
- **Innovation #2 — Regional Pest Outbreak Radar + Multilingual Switcher (`EN / ID / HI`) + Printable Digital Booking Receipts:** Real-time pest alert reporting/verification, inclusive multilingual UI switching, and tamper-evident server-priced digital fulfillment vouchers.
- **Live Weather Forecasting:** Browser GPS auto-detection + manual city search powered by an OpenWeatherMap-compatible backend proxy with zero-key live Open-Meteo real-time meteorology.
- **Analytics & Data Export:** MongoDB Aggregation pipelines visualized with Recharts + one-click RFC 4180 CSV export.
- **WCAG 2.1 AA Accessibility:** Native `<dialog>` modals, container-query responsive tables, semantic `<search>` landmarks, skip-to-content navigation, `autocomplete` hints, and `aria-pressed` password visibility toggles.

---

## Demo Accounts (1-Click Login Available on `/auth`)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Farmer (Ravi Kumar)** | `ravi@agritech.demo` | `Farmer@123` |
| **Field Expert (Dr. Meera Nair)** | `expert@agritech.demo` | `Expert@123` |
| **Admin (Ananya Rao)** | `admin@agritech.demo` | `Admin@123` |

---

## Project Structure

```text
Project5/
├── Client/                   # React 18 + Vite 6 + Tailwind CSS v4 + Recharts SPA
│   ├── public/               # Local crop-fallback.svg
│   ├── src/
│   │   ├── api/              # Axios client with JWT interceptor
│   │   ├── components/       # Navbar, Footer, ModalDialog, WeatherWidget, SafeImage
│   │   ├── context/          # AuthContext & Multilingual LanguageContext (EN/ID/HI)
│   │   └── pages/            # 13 role-aware pages (Landing, Auth, Dashboard, Farms, Crops, SoilLab, etc.)
│   ├── vercel.json           # SPA rewrite config
│   └── vite.config.js        # manualChunks code-splitting
├── Server/                   # Node.js ES Modules + Express MVC REST API
│   ├── api/index.js          # Vercel Serverless entrypoint
│   ├── config/db.js          # Cached Mongoose Atlas connection + Windows SRV DNS fix
│   ├── controllers/          # 11 modular MVC controllers
│   ├── data/crops.json       # Preloaded Crop Encyclopedia dataset
│   ├── middleware/           # JWT protect/RBAC, errorHandler, serverless-safe Multer
│   ├── models/               # 10 Mongoose schemas
│   ├── routes/               # Modular API routers mounted at /api
│   ├── tests/api.test.js     # Automated 20-assertion end-to-end API test suite
│   ├── utils/                # agroEngine.js & auditLogger.js
│   ├── seed.js               # Idempotent MongoDB Atlas database seeder
│   └── vercel.json           # Serverless routing config
├── docs/
│   ├── PROJECT_DOCUMENTATION.md
│   └── PHASE_WISE_TEMPLATES.md
└── .github/workflows/ci.yml  # Automated syntax & Vite production build CI
```

---

## Local Quick Start

### 1. Backend (`Server/`)
```bash
cd Server
npm install
# Configure Server/.env (see Server/.env.example)
npm run seed
npm test       # Runs 20 automated end-to-end API assertions
npm start
```

### 2. Frontend (`Client/`)
```bash
cd Client
npm install
npm run dev    # Runs on http://localhost:5173 (proxies /api to localhost:5000)
npm run build  # Production bundle (0 errors, 0 warnings)
```
