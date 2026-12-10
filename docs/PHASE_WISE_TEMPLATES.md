# AgriTech — Phase-Wise Implementation Templates (Weeks 1–5)

**Project:** AgriTech — Empowering Farmers Through Digital Technology  
**Architecture:** MERN Stack (MongoDB Atlas, Express.js ES Modules, React 18 + Vite 6, Node.js)  
**Domain:** Sustainability & Green Tech  
**Repository:** https://github.com/FaraFuru/agri-tech  

---

## Executive Effort & Schedule Matrix (Weeks 1–5)

| Milestone / Phase | WBS Tasks Covered | Planned Hours | Actual Hours | Effort Utilization | Status |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Milestone 1 (Week 1):** Project Setup & Configuration | Environment Setup, System Architecture Design | 10.0 h | 9.5 h | 95.0% | Completed |
| **Milestone 2 (Week 2):** Backend Development | User Authentication & Role Management, Core Feature Logic, Admin Management Module | 18.0 h | 17.0 h | 94.4% | Completed |
| **Milestone 3 (Week 3):** Database Development | Schema Design, Database Implementation | 12.0 h | 11.5 h | 95.8% | Completed |
| **Milestone 4 (Week 4):** Frontend Development | Farmer Interface Development, Admin Panel Development, Frontend-Backend Integration | 22.0 h | 20.5 h | 93.2% | Completed |
| **Milestone 5 (Week 5):** Project Implementation | Quality Assurance & Testing, Deployment | 14.0 h | 13.5 h | 96.4% | Completed |
| **Total Capstone Effort** | **12 Level-2 WBS Tasks (All 5 Milestones)** | **76.0 h** | **72.0 h** | **94.7%** | **100% Done** |

---

## Phase 1 Template — Project Setup & Configuration (Week 1)

### 1.1 Objectives
- Initialize a clean monorepo separating `Client/` (React 18 + Vite 6 + Tailwind CSS v4) and `Server/` (Node.js ES Modules + Express MVC).
- Design the end-to-end technical architecture, RBAC boundaries (`farmer`, `expert`, `admin`), and 10-collection MongoDB ER diagram.
- Configure environment security (`.env`, `.env.example`, `.gitignore`) and CI pipeline (`.github/workflows/ci.yml`).

### 1.2 Key Deliverables Produced
- `Client/package.json`, `Client/vite.config.js` (with `manualChunks` code-splitting), `Client/vercel.json`
- `Server/package.json` (`"type": "module"`), `Server/vercel.json`, `Server/api/index.js`
- `.github/workflows/ci.yml` automated syntax & build workflow
- Architectural blueprint & ER schema specification

### 1.3 Risks & Mitigations
- **Risk:** Windows local DNS resolver blocking MongoDB Atlas `mongodb+srv://` lookups.
- **Mitigation:** Implemented conditional IPv4 + public DNS override (`dns.setServers(['8.8.8.8', '1.1.1.1'])`) in `Server/config/db.js` guarded by `!process.env.VERCEL`.

---

## Phase 2 Template — Backend Development (Week 2)

### 2.1 Objectives
- Implement modular Express.js MVC layers: `controllers/`, `routes/`, `middleware/`, and `utils/`.
- Enforce password hashing (`bcryptjs`), stateless JWT authentication (`protect`), and strict RBAC guards (`authorize('admin')`, `authorize('expert', 'admin')`).
- Build domain-specific server engines: Precision Agro-Advisory Engine (`utils/agroEngine.js`), live Weather API proxy (`weatherController.js`), atomic inventory checkout (`bookingController.js`), and immutable audit logging (`utils/auditLogger.js`).

### 2.2 Key API Modules Delivered
- `/api/users` — Registration, Login, Profile, Duplicate 409 guard
- `/api/farms` & `/api/crops` — Full CRUD + Field Treatment History
- `/api/soil-reports` — Soil Health Index (0–100), NPK dosages, Weather-Aware Irrigation & ROI + Expert Review
- `/api/weather` — OpenWeatherMap API + Live Open-Meteo zero-key fallback (GPS & city search)
- `/api/pest-alerts` — Outbreak reporting + Expert/Admin IPM verification
- `/api/products` & `/api/bookings` — Marketplace CRUD, server-authoritative totals, atomic `$inc` stock sync & cancellation restoration
- `/api/forum` — Farmer Q&A with Verified Expert badges & upvotes
- `/api/admin` — User verification, MongoDB Aggregation analytics, CSV export, and Audit Logs

### 2.3 Verification Sign-Off
- Verified serverless upload safety using `os.tmpdir()` in `Server/middleware/uploadMiddleware.js`.
- Verified centralized error handling (`400`, `401`, `403`, `404`, `409`, `500`).

---

## Phase 3 Template — Database Development (Week 3)

### 3.1 Objectives
- Provision dedicated `project5` database on MongoDB Atlas (`Cluster0`).
- Define 10 relational Mongoose schemas with validation constraints, indexes, and population references.
- Build an idempotent `Server/seed.js` loading static crop reference data (`Server/data/crops.json`) plus realistic farmer, expert, admin, farm, crop, soil, pest, product, booking, forum, and audit datasets.

### 3.2 Collections Implemented
1. `users` (4 accounts across 3 roles)
2. `farms` (4 active farms with GPS, soil type, and irrigation method)
3. `crops` (5 tracked crop plantings with growth stages & treatments)
4. `cropguides` (6 complete agronomic crop profiles from `crops.json`)
5. `soilreports` (4 pre-evaluated NPK & irrigation prescriptions)
6. `pestalerts` (4 regional outbreak advisories)
7. `products` (8 certified inputs, IoT sensors, drip kits, and field services)
8. `bookings` (5 order & service bookings with unique `AGR-YYYY-...` voucher codes)
9. `forumposts` (3 community threads with verified expert replies)
10. `auditlogs` (immutable governance trail)

### 3.3 Verification Sign-Off
- Executed `npm run seed` against MongoDB Atlas with zero errors.
- Confirmed all 11 remote HTTPS image assets return HTTP 200 OK.

---

## Phase 4 Template — Frontend Development (Week 4)

### 4.1 Objectives
- Build a responsive, accessible React 18 SPA styled with Tailwind CSS v4.
- Implement dedicated interfaces for all three roles: Farmer Workspace, Field Expert Studio, and Admin Governance Console.
- Integrate Recharts analytics dashboards, CSV export, live Weather Forecast widget (Browser Geolocation + City Search), Multilingual Switcher (`EN / ID / HI`), and Printable Digital Receipts.

### 4.2 WCAG 2.1 AA & Modern Web Standards Applied
- Native HTML `<dialog>` modals via `.showModal()` with `overscroll-behavior: contain` and light-dismiss pointer fallback.
- Container-query responsive tables (`@container (width < 640px)`) with `tabIndex={0}`, `role="region"`, `<caption>`, and `<th scope>`.
- Semantic `<search>`, `<main>`, named `<nav>` landmarks, skip-to-content link, `autocomplete` hints, and `aria-pressed` password unmask toggles.

### 4.3 Verification Sign-Off
- `npm run build` in `Client/` compiled cleanly in 4.1s with **0 errors and 0 warnings** using `manualChunks` (`react-vendor`, `charts-vendor`, `icons-vendor`).

---

## Phase 5 Template — Project Implementation, Testing & Deployment (Week 5)

### 5.1 Objectives
- Execute automated end-to-end API integration testing (`npm test` in `Server/`).
- Deploy production Backend Serverless API and Frontend SPA to Vercel.
- Verify live production health, CORS login, seeded data rendering, and GitHub Skill Wallet synchronization.

### 5.2 Quality Assurance Results
- **Automated Integration Suite:** 20 / 20 assertions PASSED (100%) covering JWT auth, RBAC 403 guards, Farm/Crop CRUD, Soil Engine math, Weather API, server-side Booking price anti-tamper, atomic stock decrement/restore, Forum expert verification, Aggregation analytics, and CSV export.
- **Production Build & CI:** Vite build passed with 0 errors and 0 warnings; GitHub Actions CI workflow validated.
- **Cloud Deployment:** Live Backend API and Frontend SPA deployed on Vercel with HTTPS and live MongoDB Atlas persistence.

