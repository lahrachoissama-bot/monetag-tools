# PROJECT_MAP — MonetagTools

## 1. Project Overview

**Goal:** Build a highly scalable, serverless web platform for ad revenue generation via Monetag. The platform offers a suite of free utility microservices designed to drive traffic, increase session depth, and maximize ad impressions.

**Monetization Strategy:**
- Push/popup/in-page ads via Monetag placed between tool input and results
- SEO-optimized pages for organic discovery (each tool = landing page)
- Viral loops: QR codes embed site URL, URL shortener forces ad before redirect
- Session depth: chain tools (OCR → Edit → Convert → Download) with ad at each step
- High-bounce tools (password gen, text tools) place ads above fold

## 2. Technology Stack

| Layer | Technology | Version | Rationale |
|-------|-----------|---------|-----------|
| **Frontend** | Next.js | 14.2+ | SSG/ISR/SSR for SEO, React ecosystem, Netlify-native |
| **Language** | TypeScript | 5.4+ | Type safety, DX, ecosystem |
| **Styling** | Tailwind CSS | 3.4+ | Utility-first, rapid development, small bundle |
| **Hosting** | Netlify | — | Global CDN, serverless functions, edge functions, forms, split testing |
| **Functions** | Netlify Functions (Node.js) | 20.x | Lambda-backed, per-function scaling |
| **Edge** | Netlify Edge Functions (Deno) | — | Sub-50ms cold start for lightweight operations |
| **Database** | Supabase (PostgreSQL) | — | Serverless Postgres, real-time, RLS, generous free tier |
| **File Storage** | Supabase Storage | — | S3-compatible, CDN-distributed, public/private buckets |
| **Auth** | NextAuth.js + Supabase Auth | — | OAuth, magic links, row-level security |
| **QR Code** | `qrcode` (npm) | 1.5+ | Mature, lightweight, supports PNG/SVG |
| **Testing** | Vitest | 1.6+ | Fast, TypeScript-native, compatible with workspace monorepos |
| **Package Manager** | npm workspaces | — | Monorepo management, hoisted dependencies |

## 3. Architecture Diagram

```
┌────────────────────────────────────────────────────────────────────┐
│                         Netlify CDN                                 │
│                    monetag-tools.com                                 │
└──────────┬──────────────────┬──────────────────┬────────────────────┘
           │                  │                  │
           ▼                  ▼                  ▼
┌───────────────────┐ ┌─────────────────┐ ┌─────────────────────────┐
│   Next.js Pages   │ │ Netlify Funcs   │ │ Netlify Edge Functions  │
│   (SSG/ISR/SSR)   │ │ (Node.js)       │ │ (Deno)                  │
│                   │ │                 │ │                         │
│ /qr               │ │ /api/qr/*       │ │ /api/text-tools/*       │
│ /ocr              │ │ /api/ocr/*      │ │ /api/password/*         │
│ /convert          │ │ /api/convert/*  │ │ /api/unit-converter/*   │
│ /shorten          │ │ /api/shorten/*  │ │                         │
│ /password         │ │ /api/*          │ │                         │
│ /text-tools       │ └────────┬────────┘ └───────────┬─────────────┘
│ /unit-converter   │          │                      │
└───────────────────┘          │                      │
                               ▼                      ▼
                    ┌────────────────────────────────────────┐
                    │         Domain Packages                 │
                    │  @monetag/core-qr    (Clean Arch)      │
                    │  @monetag/core-ocr   (Clean Arch)      │
                    │  @monetag/core-shared (Shared kernel)  │
                    └────────────────┬───────────────────────┘
                                     │
                                     ▼
                    ┌────────────────────────────────────────┐
                    │            Data Layer                   │
                    │  Supabase PostgreSQL (D1 alternative)   │
                    │  Supabase Storage (R2 alternative)      │
                    │  Upstash Redis (optional, for rate limit)│
                    └────────────────────────────────────────┘
```

## 4. Service Registry

| Service | Route | Function | Type | Storage | Status |
|---------|-------|----------|------|---------|--------|
| **QR Generator** | `/qr` | Generate QR codes (text, vCard, WiFi, email, SMS) | API Function | — | ✅ Live |
| **QR Batch** | `/qr/batch` | Batch generate multiple QR codes | API Function | — | ✅ Live |
| Image OCR | `/ocr` | Extract text from images + text editing | API Function | Supabase Storage | 📅 P3 |
| Media Converter | `/convert` | Convert images/video/audio formats | API Function | Supabase Storage | 📅 P4 |
| URL Shortener | `/shorten` | Short links + click analytics | API Function | Supabase DB + Redis | 📅 P5 |
| Password Tools | `/password` | Password gen, hash check, strength | Edge Function | — | 📅 P6 |
| Text Tools | `/text-tools` | Case converter, JSON format, diff | Edge Function | — | 📅 P7 |
| Unit Converter | `/unit-converter` | Length, temp, data, currency | Edge Function | — | 📅 P8 |

## 5. SYSTEM_FLOW — QR Code Generation (Reference Flow)

```
User → [Browser] → GET /qr → Next.js SSG page (SEO HTML)
                → Fill form → POST /api/qr/generate
                → Netlify CDN → Edge caching
                → netlify/functions/qr/generate.ts (Handler)
                    → parseBody() validates JSON
                    → GenerateQrUseCase.execute(body)
                        → Zod schema validation
                        → QrcodeLibAdapter.generate(options)
                            → Build content string (vCard/WiFi/URL)
                            → qrcode.toBuffer()
                            → Create QrCode entity
                    → Return { id, dataUri, format, mimeType }
                → Browser renders image
                → User clicks Download → <a> download attribute
```

## 6. Clean Architecture Per Service

Each microservice package follows Hexagonal Architecture:

```
packages/core-{service}/
├── src/
│   ├── domain/
│   │   ├── *.entity.ts          — Business entities
│   │   ├── *.vo.ts              — Value objects
│   │   └── ports/
│   │       └── *.port.ts        — Interface definitions (ports)
│   ├── application/
│   │   ├── *.usecase.ts         — Use cases (business logic)
│   │   └── __tests__/
│   │       └── *.test.ts        — Unit tests
│   └── infrastructure/
│       └── *.adapter.ts         — Adapter implementations
└── index.ts                     — Public API exports
```

**Dependency Rule:** `application/` depends on `domain/` only. `infrastructure/` depends on `domain/` (implements ports). `presentation/` (Netlify handlers) depends on `application/`.

## 7. Domain Model (Current)

```
QrCode (Entity)
├── id: string (UUID)
├── content: string (raw content encoded in QR)
├── format: 'png' | 'svg'
├── data: string (base64 encoded image)
└── createdAt: Date

QrOptions (Value Object)
├── content: string
├── type: 'text' | 'url' | 'vcard' | 'wifi' | 'email' | 'sms'
├── size: number (100-1000)
├── format: 'png' | 'svg'
├── color: { dark: string, light: string }
├── margin: number (0-10)
├── errorCorrection: 'L' | 'M' | 'Q' | 'H'
└── logo?: { url: string, size: number }

QrGeneratorPort (Interface)
├── generate(options: QrOptions): Promise<QrCode>
└── generateBatch(options: QrOptions[]): Promise<QrCode[]>
```

## 8. Ad Revenue Strategy

| Placement | Format | Service |
|-----------|--------|---------|
| Header (below nav) | Leaderboard (728x90) | All pages |
| Sidebar (on tool pages) | Rectangle (300x250) | /qr, /ocr, /convert |
| Between input and results | In-page | All tool pages |
| Footer | Banner (468x60) | All pages |
| Redirect (URL shortener) | Interstitial | /shorten |
| Before download | Content lock | /ocr, /convert |
| SEO articles | In-text ads | Blog/guide pages |

## 9. Deployment Pipeline

```
Git Push → GitHub → Netlify Auto-Deploy
  → npm install (workspaces hoisted)
  → npm run build (Next.js build)
  → Netlify Functions bundled
  → Deploy to global CDN
  → Branch deploys for preview
```

## 10. Security Measures

- CSP headers in `netlify.toml` and `next.config.js`
- Input validation via Zod schemas (all API endpoints)
- CORS: restricted to own domain (except public API)
- Rate limiting: Upstash Redis for function-level throttling
- Auth: NextAuth.js for admin dashboard (future)
- OWASP Top 10: XSS prevention (React escaping), CSRF (SameSite cookies), SQL injection (parameterized queries via Supabase)
- File uploads: size limits, type validation, malware scanning (future)

## 11. Testing Strategy

| Type | Tool | Scope |
|------|------|-------|
| Unit | Vitest | Domain entities, value objects, use cases |
| Integration | Vitest + Supabase local | Repository adapters, infrastructure |
| E2E | Playwright | Critical user flows (QR gen → download) |
| API | Vitest + Netlify CLI | Function handlers (request/response) |
