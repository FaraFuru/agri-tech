# AgriTech — Project Documentation

**Project Title:** AgriTech — Empowering Farmers Through Digital Technology  
**Technology Stack:** MERN (MongoDB Atlas, Express.js ES Modules, React 18 + Vite 6, Node.js, Tailwind CSS v4, Recharts)  
**Domain:** Sustainability & Green Tech  
**Live Frontend Demo:** https://agritech-app-omega.vercel.app  
**Live Backend API:** https://agritech-api-six.vercel.app  
**Live Health Endpoint:** https://agritech-api-six.vercel.app/api/health  
**GitHub Repository:** https://github.com/FaraFuru/agri-tech  

---

## 1. Executive Overview & Problem Statement

Smallholder and rural farmers such as Ravi (growing rice, wheat, groundnut, and vegetables) face recurring yield losses caused by inconsistent irrigation, unpredictable weather shifts, uncalibrated fertilizer application, delayed pest identification, and limited access to certified agricultural specialists.

**AgriTech** resolves these operational barriers by unifying farm land management, crop lifecycle monitoring, precision soil NPK diagnostics, real-time meteorological and smart irrigation advisories, expert-verified pest outbreak alerts, an agricultural inputs/services marketplace with server-verified pricing, and a peer-to-expert community forum into a single cloud-deployed MERN web application.

---

## 2. System Architecture

The application implements a decoupled three-tier architecture deployed on Vercel and MongoDB Atlas:

1. **Presentation Layer (`Client/`)**: Single Page Application built with React 18, Vite 6 (`manualChunks` code-splitting into `react-vendor`, `charts-vendor`, and `icons-vendor`), Tailwind CSS v4, React Router v6, Recharts, Lucide icons, and a multilingual `EN / ID / HI` interface switcher.
2. **Application & API Layer (`Server/`)**: Modular Express.js ES Modules REST API structured strictly under the MVC pattern (`models/`, `controllers/`, `routes/`, `middleware/`, `utils/`, `config/`, `api/index.js`). Includes JWT authentication, Role-Based Access Control (RBAC), centralized error handling, serverless-safe Multer uploads (`os.tmpdir()`), an external Weather API proxy (OpenWeatherMap compatible with live Open-Meteo fallback), and the Precision Agro-Advisory Engine.
3. **Persistence Layer (MongoDB Atlas)**: Dedicated `project5` database hosting 10 normalized Mongoose collections with connection caching for serverless invocations and conditional IPv4 + public DNS SRV resolution (`8.8.8.8`, `1.1.1.1`) for reliable local Windows development.

---

## 3. Role-Based Access Control (RBAC) & User Workflows

| Role | Seeded Demo Account | Authorized Capabilities |
| :--- | :--- | :--- |
| **Farmer (`farmer`)** | `ravi@agritech.demo` / `Farmer@123` | Farm CRUD, Crop lifecycle & field treatment logging, Soil NPK analysis & irrigation plans, Live GPS/city weather, Crop Encyclopedia, Marketplace orders & service bookings, Printable Digital Receipts, Pest sighting reports, Community Forum, Personal Yield Analytics + CSV export |
| **Field Expert (`expert`)** | `expert@agritech.demo` / `Expert@123` | All farmer read capabilities plus Agronomic Soil Report sign-off & tailored prescriptions, Pest Outbreak verification & IPM treatments, Verified Agronomist Forum replies, Regional Soil Health analytics |
| **Admin (`admin`)** | `admin@agritech.demo` / `Admin@123` | User verification & account governance, Product & Service inventory CRUD, Crop Encyclopedia CRUD, Full order fulfillment orchestration (`pending` → `confirmed` → `on the way` → `delivered` / `cancelled`), Platform MongoDB Aggregation analytics + CSV export, Immutable Audit Logs |

---

## 4. Database Schema & Entity-Relationship Model

1. **`User`**: `name`, `email` (unique), `password` (bcrypt hashed), `role` (`farmer|expert|admin`), `phone`, `address`, `region`, `specialization`, `isVerified`, `preferredLanguage`.
2. **`Farm`**: `owner` (ref `User`), `name`, `location`, `latitude`, `longitude`, `areaSize`, `soilType`, `irrigationMethod`, `primaryCrop`, `establishedDate`, `status`.
3. **`Crop`**: `farmer` (ref `User`), `farm` (ref `Farm`), `cropName`, `variety`, `cropType`, `quantity`, `unit`, `growthStage`, `healthStatus`, `plantedDate`, `estimatedHarvestDate`, `expectedYieldKg`, `actualYieldKg`, `treatmentsApplied[]`.
4. **`CropGuide`** (preloaded from `Server/data/crops.json`): `name`, `scientificName`, `cropType`, `season`, `growthPeriod`, `sowingTime`, `harvestTime`, `climate`, `soilType`, `optimalPh`, `optimalMoisture`, `npkTarget`, `waterRequirementMm`, `recommendedPesticides[]`, `recommendedFertilizers[]`, `commonPests[]`, `marketPricePerQuintal`, `imageUrl`, `description`.
5. **`SoilReport`**: `farmer`, `farm`, `cropName`, `ph`, `moisture`, `nitrogen`, `phosphorus`, `potassium`, `organicCarbon`, `soilHealthScore` (0–100), `grade`, `fertilizerPlan[]`, `irrigationPlan`, `roiProjection`, `reviewedBy`, `expertNote`, `testedAt`.
6. **`PestAlert`**: `title`, `cropAffected`, `region`, `severity`, `symptoms`, `preventiveMeasures`, `recommendedTreatment`, `status`, `reportedBy`, `verifiedBy`.
7. **`Product`**: `name`, `category`, `price`, `unit`, `stock`, `supplier`, `description`, `imageUrl`, `isService`, `rating`, `createdBy`.
8. **`Booking`**: `bookingCode` (unique), `user`, `product`, `farm`, `customerName`, `customerEmail`, `customerPhone`, `deliveryAddress`, `quantity`, `unitPrice`, `convenienceFee`, `totalAmount` (authoritative server-side), `bookingDate`, `scheduledDate`, `status`, `paymentMethod`, `notes`.
9. **`ForumPost`**: `author`, `title`, `category`, `cropTag`, `content`, `upvotes[]`, `isResolved`, `replies[{ author, content, isExpertVerified, createdAt }]`.
10. **`AuditLog`**: `actor`, `actorName`, `actorRole`, `action`, `targetType`, `targetId`, `details`, `createdAt`.

---

## 5. REST API Reference Matrix

| Method | Endpoint | Access | Responsibility |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Live API & MongoDB Atlas connectivity check |
| `POST` | `/api/users/register` | Public | Create farmer/expert account with duplicate 409 check |
| `POST` | `/api/users/login` | Public | Authenticate user and return signed JWT token |
| `GET/PUT` | `/api/users/profile` | Auth | Retrieve or update authenticated profile |
| `GET/POST/PUT/DELETE` | `/api/farms`, `/api/farms/:id` | Auth | Manage farmer land parcels (owner-scoped for farmers) |
| `GET/POST/PUT/DELETE` | `/api/crops`, `/api/crops/:id` | Auth | Manage crop plantings, stages, and yields |
| `POST` | `/api/crops/:id/treatments` | Auth | Append fertilizer/pesticide/irrigation log entry |
| `GET/POST/PUT/DELETE` | `/api/crop-guides` | Public / Admin | Browse or manage agronomic crop encyclopedia |
| `GET/POST` | `/api/soil-reports` | Auth | Run Precision Agro-Advisory Engine & list soil history |
| `PATCH` | `/api/soil-reports/:id/review` | Expert/Admin | Publish verified agronomic review note |
| `GET` | `/api/weather` | Public | Live weather by `?city=` or `?lat=&lon=` + agro advisory |
| `GET/POST/PATCH` | `/api/pest-alerts` | Public/Auth/Expert | Browse, report, and verify regional pest outbreaks |
| `GET/POST/PUT/DELETE` | `/api/products` | Public / Admin | Browse or manage marketplace catalog & inventory |
| `GET/POST` | `/api/bookings` | Auth | Authoritative server-priced booking + atomic stock decrement |
| `PATCH` | `/api/bookings/:id/status` | Auth / Admin | Fulfillment status transition + atomic cancel stock restore |
| `GET/POST/PATCH` | `/api/forum` | Public / Auth | Community discussions, verified expert replies, upvotes |
| `GET` | `/api/admin/analytics` | Auth | Role-scoped MongoDB Aggregation analytics |
| `GET` | `/api/admin/analytics/export` | Auth | Download crop & yield report as RFC 4180 CSV |
| `GET/PATCH/DELETE` | `/api/admin/users` | Admin | User verification toggle and account administration |
| `GET` | `/api/admin/audit-logs` | Expert/Admin | Immutable platform governance & security audit trail |

---

## 6. Two Domain-Specific Innovations

### Innovation 1: Precision Agro-Advisory Engine (NPK Prescription + Weather-Aware Smart Irrigation & ROI Estimator)
Implemented in `Server/utils/agroEngine.js`, this deterministic agronomic computation engine compares submitted soil readings (`pH`, `moisture %`, `N`, `P`, `K`, `organicCarbon`) against the crop's ideal calibration targets in `CropGuide`. It calculates a 0–100 **Soil Health Index** (`Optimal`, `Good`, `Moderate`, `Deficient`), computes exact **kg/acre dosages** for Neem-Coated Urea, DAP, MOP, Agricultural Lime, or Gypsum, fuses live rainfall/temperature/humidity data into a **Smart Drip Irrigation Schedule** estimating up to 45% water savings, and generates a **Projected Net Profit (ROI)** forecast based on reference mandi prices.

### Innovation 2: Regional Pest Outbreak Radar + Multilingual Accessibility Switcher + Printable Digital Booking Receipt
Bridges rural field visibility and governance by combining:
1. **Pest Outbreak Radar**: Farmers flag crop symptoms in real time; certified Field Experts verify outbreaks, prescribe IPM protocols, and transition severity/status across regions.
2. **Multilingual UI Switcher (`EN / ID / HI`)**: Live translation switcher supporting English, Bahasa Indonesia, and Hindi (`document.documentElement.lang` synced) for regional accessibility.
3. **Printable Digital Fulfillment Voucher**: Every order/service booking generates a tamper-evident voucher (`AGR-YYYY-...`) displaying server-computed pricing, delivery metadata, and dedicated `@media print` styling.

---

## 7. Security Threat Model & Scalability Design

- **Password Security**: Passwords are never stored or returned in plaintext (`select: false`, salted `bcryptjs` hashing via Mongoose `pre('save')` hook).
- **Stateless Auth & RBAC**: All private endpoints verify `Authorization: Bearer <token>` via `protect`, while privileged operations enforce `authorize('admin')` or `authorize('expert', 'admin')` returning HTTP `403 Forbidden` on unauthorized escalation attempts. Self-registration is locked to `farmer` or `expert` (never `admin`).
- **Price Tampering & Race-Condition Defense**: `bookingController.js` ignores any client-submitted `totalAmount` and calculates `unitPrice * quantity + 45` exclusively from the database document, paired with an atomic conditional update `Product.findOneAndUpdate({ _id, stock: { $gte: qty } }, { $inc: { stock: -qty } })` that prevents overselling and restores stock atomically upon cancellation.
- **HTTP Hardening**: `helmet()` security headers, multi-origin `CLIENT_URL` CORS configuration, JSON body size limits (`5mb`), and immutable `AuditLog` tracking of all administrative mutations.
- **Serverless Scalability**: Cached Mongoose connection promise across warm serverless invocations, `os.tmpdir()` Multer upload directory on Vercel's read-only `/var/task`, and Vite `manualChunks` splitting (`< 400 kB` max chunk).

---

## 8. Accessibility & Inclusive Design (WCAG 2.1 AA)

Guided by Modern Web Guidance best practices:
- **Native `<dialog>` Modals**: All forms and receipts render inside native `<dialog>` invoked with `.showModal()` for built-in top-layer promotion, inert backdrop, `Esc` dismissal, automatic focus restoration, `overscroll-behavior: contain` scroll locking, and pointer-bounds light-dismiss fallback.
- **Keyboard-Navigable Responsive Tables**: Tables sit inside `<div tabIndex={0} role="region" aria-labelledby="...">` with semantic `<caption>`, `<th scope="col|row">`, sticky headers, and `@container (width < 640px)` mobile card transformations.
- **Accessible Forms & Landmarks**: Explicit `<label htmlFor>`, `autocomplete` attributes, password unmask toggle with `aria-pressed`, `aria-live="polite"` weather announcements, `<search>` landmarks, skip-to-main-content link, `>= 4.5:1` emerald/slate contrast ratios, and `prefers-reduced-motion` compliance.

---

## 9. Automated Testing Matrix & Verification

Executed via `npm test` in `Server/` against MongoDB Atlas (`project5`): **20 / 20 assertions PASSED (100%)**.

| Test Suite Area | Assertions Verified | Result |
| :--- | :--- | :---: |
| Health & Connectivity | `GET /api/health` returns HTTP 200 & `database=project5` | PASS |
| Auth & Security | Farmer/Expert/Admin JWT login, duplicate email HTTP 409, unauthenticated HTTP 401 | PASS |
| RBAC Enforcement | Farmer blocked from `/api/admin/users` (403) & `POST /api/products` (403) | PASS |
| Farms & Crops CRUD | Create farm, link crop, append field treatment log, delete cleanup | PASS |
| Precision Soil Engine | Computes Soil Health Score (0–100), NPK plan, irrigation, ROI + Expert review | PASS |
| Live Weather & Guides | Live meteorological lookup (`Hyderabad`) + 6+ Crop Guides loaded | PASS |
| Marketplace Integrity | Anti-tamper server total, atomic stock decrement, atomic stock restore on cancel | PASS |
| Pest Radar & Forum | Farmer alert + expert verification; forum question + verified expert reply | PASS |
| Analytics & Governance | MongoDB Aggregation analytics, CSV download, immutable AuditLog verification | PASS |

---

## 10. Engineering Challenges Overcome

1. **Windows Local DNS SRV Resolution for MongoDB Atlas**: Local ISP DNS servers frequently reject `mongodb+srv://` SRV queries on Windows. Resolved cleanly in `Server/config/db.js` by applying `dns.setServers(['8.8.8.8', '1.1.1.1'])` conditionally when `!process.env.VERCEL` alongside IPv4 `family: 4`.
2. **Zero-Key Live Weather Reliability**: OpenWeatherMap requires user-provisioned API keys that fail when unset. Implemented a dual-provider proxy in `weatherController.js` supporting `OPENWEATHER_API_KEY` when configured while seamlessly falling back to live Open-Meteo geocoding and 5-day forecast endpoints so real-time weather works immediately in production.
3. **Serverless Read-Only Filesystem**: Vercel's `/var/task` throws `EROFS` on local `uploads/` writes. Resolved by dynamically routing Multer storage to `path.join(os.tmpdir(), 'agritech-uploads')` when `process.env.VERCEL` is present, paired with verified HTTPS CDN imagery and a local SVG fallback (`crop-fallback.svg`).
4. **Bundle Optimization**: Recharts and Lucide icon bundles can exceed Vite's 500 kB chunk limit. Configured deterministic `manualChunks` in `Client/vite.config.js` so production builds complete with 0 errors and 0 warnings.
