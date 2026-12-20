# Project Kaenn — Full Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a full Laravel 11 + React 18 + Vite + Tailwind CSS website for Project Kaenn — a 1-of-1 exclusive digital product vault.

**Architecture:** Laravel as API-only backend (JSON API, no Blade views for pages), React SPA consuming the API. No auth initially — public catalog, listing detail, and checkout form. Data: SQLite for local dev, Postgres for prod.

**Tech Stack:**
- Laravel 11 (PHP 8.3)
- React 18, Vite 5, Tailwind CSS 3.4
- React Router 6 (react-router-dom)
- axios for API calls
- No state management (useState/useContext sufficient)
- Font: Inter + JetBrains Mono (self-hosted via @font-face or CDN)

**Spec:** `design.md` (Swiss Design Gráfico tokens) + `designs/projectkaenn.figcraft` (figcraft document)

## Global Constraints

- No AI copy clichés: "Elevate", "Seamless", "Unleash", "Next-Gen"
- No emojis in UI — use SVG icons only
- No decorative gradients — flat color only
- No shadows heavier than `0 2px 8px rgba(0,0,0,0.08)`
- No pure black — use `#1A1A1A`
- Max container width: 1280px centered with 24px side padding
- Mobile breakpoint: 768px
- Fonts: Inter (body/headings), JetBrains Mono (labels/captions/code)
- Colors: primary #D82C2C, black #1A1A1A, white #FFFFFF, grey #A9B2B1, blue #0033A0, light-grey #F2F2F2
- Card corner radius: 2px (from figcraft), buttons: 2px
- z-index: base(0) / sticky-nav(100) / overlay(200) / modal(300) / toast(500)

## Data Model

From figcraft document analysis:

```
listing:
  - id (uuid)
  - slug (string, unique)
  - title (string)
  - category (enum: landing_page, dashboard, saas, e_commerce, f_and_b, portfolio, business_website)
  - price_cents (integer)
  - status (enum: available, sold)
  - description (text)
  - image_url (nullable string — placeholder for now)
  - license_type (string, default "exclusive_1_of_1")
  - delivery_type (string, default "instant_source_download")
  - delisted_date (timestamp, nullable)
  - featured (boolean, default false)
  - published (boolean, default true)
  - sort_order (integer, default 0)
```

## File Structure

```
projectkaenn/
├── server/                    # Laravel backend
│   ├── app/
│   │   ├── Models/Listing.php
│   │   ├── Http/Controllers/ListingController.php
│   │   └── Http/Requests/CheckoutRequest.php
│   ├── database/
│   │   ├── migrations/2026_12_20_000001_create_listings_table.php
│   │   └── seeders/ListingSeeder.php
│   ├── routes/api.php
│   ├── bootstrap/app.php
│   └── composer.json
├── frontend/                  # React SPA
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── index.css
│   │   ├── api/client.js
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Navbar.jsx
│   │   │   │   ├── Footer.jsx
│   │   │   │   └── MobileNav.jsx
│   │   │   ├── ListingCard.jsx
│   │   │   ├── CategoryPills.jsx
│   │   │   ├── FilterBar.jsx
│   │   │   └── CheckoutForm.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Catalog.jsx
│   │   │   ├── ListingDetail.jsx
│   │   │   ├── Checkout.jsx
│   │   │   └── NotFound.jsx
│   │   └── hooks/
│   │       └── useListings.js
│   ├── index.html
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── vite.config.js
│   └── package.json
├── design.md
└── docs/
```

---

### Task 1: Scaffold Laravel API

**Files:**
- Create: `server/` (full Laravel 11 skeleton via composer)
- Create: `server/app/Models/Listing.php`
- Create: `server/app/Http/Controllers/ListingController.php`
- Create: `server/app/Http/Requests/CheckoutRequest.php`
- Create: `server/database/migrations/2026_12_20_000001_create_listings_table.php`
- Create: `server/database/seeders/ListingSeeder.php`
- Create: `server/routes/api.php`
- Modify: `server/bootstrap/app.php` (API routes + CORS)

**Interfaces:**
- Produces:
  - `GET /api/listings` → `Listing[]` (all published, sorted by sort_order)
  - `GET /api/listings/featured` → `Listing|null`
  - `GET /api/listings/{slug}` → `Listing`
  - `GET /api/categories` → `string[]`

- [ ] **Step 1: Create Laravel skeleton**

```bash
cd C:\projek\projectkaenn
composer create-project laravel/laravel server
cd server
php artisan make:model Listing
php artisan make:controller ListingController --api
php artisan make:model Listing
php artisan make:seeder ListingSeeder
```

- [ ] **Step 2: Create migration**

```php
// server/database/migrations/2026_12_20_000001_create_listings_table.php
return new class extends Migration {
    public function up(): void {
        Schema::create('listings', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('slug')->unique();
            $table->string('title');
            $table->string('category');
            $table->integer('price_cents');
            $table->string('status')->default('available');
            $table->text('description')->nullable();
            $table->string('image_url')->nullable();
            $table->string('license_type')->default('exclusive_1_of_1');
            $table->string('delivery_type')->default('instant_source_download');
            $table->timestamp('delisted_at')->nullable();
            $table->boolean('featured')->default(false);
            $table->boolean('published')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });
    }
};
```

- [ ] **Step 3: Create Eloquent model**

```php
// server/app/Models/Listing.php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Listing extends Model
{
    use HasUuids;

    protected $fillable = [
        'slug', 'title', 'category', 'price_cents', 'status',
        'description', 'image_url', 'license_type', 'delivery_type',
        'delisted_at', 'featured', 'published', 'sort_order',
    ];

    protected $casts = [
        'featured' => 'boolean',
        'published' => 'boolean',
        'delisted_at' => 'datetime',
    ];

    public function scopeAvailable($query)
    {
        return $query->where('status', 'available')->where('published', true);
    }
}
```

- [ ] **Step 4: Create controller**

```php
// server/app/Http/Controllers/ListingController.php
namespace App\Http\Controllers;

use App\Models\Listing;
use Illuminate\Http\JsonResponse;

class ListingController extends Controller
{
    public function index(): JsonResponse
    {
        $listings = Listing::available()->orderBy('sort_order')->get();
        return response()->json($listings);
    }

    public function featured(): JsonResponse
    {
        $listing = Listing::available()->where('featured', true)->first();
        return response()->json($listing);
    }

    public function show(string $slug): JsonResponse
    {
        $listing = Listing::where('slug', $slug)->firstOrFail();
        return response()->json([
            ...$listing->toArray(),
            'wa_link' => 'https://wa.me/6287790130031?text=' . rawurlencode(
                "Halo, saya mau beli listing: {$listing->title} ({$listing->slug})"
            ),
        ]);
    }

    public function categories(): JsonResponse
    {
        return response()->json([
            'landing_page', 'dashboard', 'saas',
            'e_commerce', 'f_and_b', 'portfolio', 'business_website',
        ]);
    }
}
```

- [ ] **Step 5: Add routes**

```php
// server/routes/api.php
use App\Http\Controllers\ListingController;
use App\Http\Requests\CheckoutRequest;
use App\Models\Listing;

Route::get('/listings', [ListingController::class, 'index']);
Route::get('/listings/featured', [ListingController::class, 'featured']);
Route::get('/listings/{slug}', [ListingController::class, 'show']);
Route::get('/categories', [ListingController::class, 'categories']);

Route::post('/checkout', function (CheckoutRequest $request) {
    // Checkout sekarang WA redirect — tidak ada transaksi di backend
    $listing = Listing::where('slug', $request->validated('listing_slug'))->firstOrFail();
    if ($listing->status !== 'available') {
        abort(400, 'Listing is not available.');
    }
    $message = "Halo, saya mau beli listing: {$listing->title} ({$listing->slug})";
    return response()->json([
        'wa_link' => "https://wa.me/6287790130031?text=" . rawurlencode($message),
        'listing' => $listing,
    ]);
});
```

- [ ] **Step 6: Create CheckoutRequest**

```php
// server/app/Http/Requests/CheckoutRequest.php
namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CheckoutRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'listing_slug' => 'required|string|exists:listings,slug',
            'full_name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'payment_method' => 'required|in:qris,instant_transfer',
        ];
    }
}
```

- [ ] **Step 7: Create seed**

```php
// server/database/seeders/ListingSeeder.php
namespace Database\Seeders;

use App\Models\Listing;

class ListingSeeder extends Seeder
{
    public function run(): void
    {
        $listings = [
            ['slug' => 'arka-land-living', 'title' => 'ArkaLand Living', 'category' => 'landing_page', 'price_cents' => 45000, 'status' => 'available', 'description' => 'A minimalist landing page template for real estate and property brands. Clean Swiss typography, flexible grid, production-ready code.', 'featured' => true, 'sort_order' => 1],
            ['slug' => 'kopi-tani-roasters', 'title' => 'Kopi Tani Roasters', 'category' => 'f_and_b', 'price_cents' => 28000, 'status' => 'available', 'description' => 'F&B landing page for artisan coffee roasters. Brew guides, wholesale portal, single-origin story.', 'sort_order' => 2],
            ['slug' => 'sora-ledger', 'title' => 'Sora Ledger', 'category' => 'dashboard', 'price_cents' => 38000, 'status' => 'available', 'description' => 'Finance dashboard template for SaaS billing. Revenue analytics, MRR tracking, invoice management.', 'sort_order' => 3],
            ['slug' => 'nocturne-studio', 'title' => 'Nocturne Studio', 'category' => 'portfolio', 'price_cents' => 34000, 'status' => 'sold', 'delisted_at' => now(), 'description' => 'Dark-mode portfolio for creative studios. Case study sections, work gallery, contact flow.', 'sort_order' => 4],
            ['slug' => 'bentoflow-saas', 'title' => 'BentoFlow SaaS', 'category' => 'saas', 'price_cents' => 52000, 'status' => 'available', 'description' => 'Bento-grid SaaS landing + dashboard. Onboarding flow, team management, API keys panel.', 'sort_order' => 5],
            ['slug' => 'rasa-botanica', 'title' => 'Rasa Botanica', 'category' => 'e_commerce', 'price_cents' => 29000, 'status' => 'available', 'description' => 'Botanical e-commerce storefront. Product cards, cart, checkout, order tracking.', 'sort_order' => 6],
        ];

        foreach ($listings as $l) {
            Listing::updateOrCreate(['slug' => $l['slug']], $l);
        }
    }
}
```

- [ ] **Step 8: Set up CORS and run migrations**

In `server/config/cors.php` (or `bootstrap/app.php`):
```php
'paths' => ['api/*'],
'allowed_origins' => ['http://localhost:5173'],
'allowed_methods' => ['GET', 'POST'],
'allowed_headers' => ['Content-Type', 'X-Requested-With'],
```

```bash
cd server
php artisan migrate
php artisan db:seed --class=ListingSeeder
php artisan serve
```

- [ ] **Step 9: Verify API**

```bash
curl http://localhost:8000/api/listings
# Expected: JSON array of 6 listings
curl http://localhost:8000/api/listings/featured
# Expected: ArkaLand Living
curl http://localhost:8000/api/listings/arka-land-living
# Expected: single listing
```

- [ ] **Step 10: Commit**

```bash
git add server/
git commit -m "feat(api): scaffold Laravel 11 backend with listings API + seed"
```

---

### Task 2: Scaffold React + Vite + Tailwind

**Files:**
- Create: `frontend/` (Vite React project)
- Create: `frontend/tailwind.config.js`
- Create: `frontend/postcss.config.js`
- Create: `frontend/index.html`
- Modify: `frontend/package.json`

**Interfaces:**
- Consumes: Laravel API (Task 1)
- Produces:
  - `frontend/src/main.jsx` — SPA entry
  - `frontend/src/App.jsx` — Router + layout
  - Tailwind config with Swiss design tokens

- [ ] **Step 1: Create Vite project**

```bash
cd C:\projek\projectkaenn
npm create vite@latest frontend -- --template react
cd frontend
npm install react-router-dom axios
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

- [ ] **Step 2: Configure Tailwind**

```js
// frontend/tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#D82C2C',
        black: '#1A1A1A',
        white: '#FFFFFF',
        grey: '#A9B2B1',
        blue: '#0033A0',
        'light-grey': '#F2F2F2',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      letterSpacing: {
        tight: '-0.04em',
        tighter: '-0.06em',
        wide: '0.08em',
        wider: '0.12em',
      },
      maxWidth: {
        'screen': '1280px',
      },
    },
  },
  plugins: [],
};
```

- [ ] **Step 3: Set up index.css with fonts + base styles**

```css
/* frontend/src/index.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap');

@layer base {
  html {
    scroll-behavior: smooth;
  }
  body {
    @apply bg-white text-black font-sans antialiased;
  }
}

@layer components {
  .container {
    @apply max-w-screen mx-auto px-6;
  }
}
```

- [ ] **Step 4: Verify Tailwind works**

```bash
cd frontend
npm run dev
# Open http://localhost:5173 — should show Vite React page with Tailwind reset
```

- [ ] **Step 5: Commit**

```bash
git add frontend/
git commit -m "feat(frontend): scaffold Vite + React + Tailwind with design tokens"
```

---

### Task 3: API Client + Data Hook

**Files:**
- Create: `frontend/src/api/client.js`
- Create: `frontend/src/hooks/useListings.js`

**Interfaces:**
- Consumes: Laravel API endpoints
- Produces:
  - `api.get(path, params?)` — axios instance with baseURL
  - `useListings()` → `{ listings, loading, error, refetch }`
  - `useFeaturedListing()` → `{ listing, loading, error }`

- [ ] **Step 1: Create API client**

```js
// frontend/src/api/client.js
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' },
});

export default api;
```

Add `.env` to frontend:
```
VITE_API_URL=http://localhost:8000/api
```

- [ ] **Step 2: Create hooks**

```js
// frontend/src/hooks/useListings.js
import { useState, useEffect } from 'react';
import api from '../api/client';

export function useListings(params = {}) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    api.get('/listings', { params })
      .then(res => { setListings(res.data); setError(null); })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [JSON.stringify(params)]);

  return { listings, loading, error };
}

export function useFeaturedListing() {
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get('/listings/featured')
      .then(res => { setListing(res.data); setError(null); })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return { listing, loading, error };
}
```

- [ ] **Step 3: Verify API connection**

Add a test route that hits the API and check the console:
```jsx
// Temporary test in App.jsx
useEffect(() => {
  fetch('http://localhost:8000/api/listings').then(r => r.json()).then(d => console.log('API OK', d.length));
}, []);
```

- [ ] **Step 4: Commit**

```bash
git add frontend/src/api/ frontend/src/hooks/
git commit -m "feat(frontend): API client + useListings/useFeaturedListing hooks"
```

---

### Task 4: Layout Components (Navbar + Footer)

**Files:**
- Create: `frontend/src/components/layout/Navbar.jsx`
- Create: `frontend/src/components/layout/Footer.jsx`
- Create: `frontend/src/components/layout/MobileNav.jsx`
- Modify: `frontend/src/App.jsx`

**Interfaces:**
- Produces:
  - `<Navbar />` — sticky top, white bg, bottom border #E2E4E4, space-between: logo+brand | nav links (Home, Projects, How It Works) | CTA button "Browse Vault"
  - `<Footer />` — dark #1A1A1A bg, 60px tall, space-between: "PROJECT KAENN — EXCLUSIVE 1-OF-1 DIGITAL VAULT" | "05 AVAILABLE / 01 SOLD · JAKARTA, ID"
  - `<MobileNav />` — hamburger toggle, slide-out panel with same nav items

- [ ] **Step 1: Create Navbar**

```jsx
// frontend/src/components/layout/Navbar.jsx
import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-[100] bg-white border-b border-[#E2E4E4]">
      <div className="container h-[56px] flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-1.5">
          <div className="w-2 h-2 bg-primary rounded-none" />
          <span className="font-mono text-[11px] font-bold tracking-[0.15em]">PROJECT KAENN</span>
        </Link>

        {/* Desktop nav — hidden on mobile */}
        <div className="hidden md:flex items-center gap-8">
          <Link to="/" className="text-[14px] hover:text-primary transition-colors">Home</Link>
          <Link to="/catalog" className="text-[14px] hover:text-primary transition-colors">Projects</Link>
          <a href="#" className="text-[14px] hover:text-primary transition-colors">How It Works</a>
        </div>

        {/* CTA + mobile hamburger */}
        <div className="flex items-center gap-4">
          <Link to="/catalog" className="hidden md:inline-flex px-5 py-2.5 bg-black text-white font-mono text-[12px] font-medium tracking-[0.05em] rounded-[2px] hover:bg-[#333] transition-colors">
            Browse Vault
          </Link>
          {/* Mobile hamburger */}
          <button className="md:hidden w-8 h-8 flex flex-col items-center justify-center gap-1" aria-label="Menu">
            <span className="w-4 h-[1.5px] bg-black" />
            <span className="w-4 h-[1.5px] bg-black" />
            <span className="w-4 h-[1.5px] bg-black" />
          </button>
        </div>
      </div>
    </nav>
  );
}
```

- [ ] **Step 2: Create Footer**

```jsx
// frontend/src/components/layout/Footer.jsx
export default function Footer() {
  return (
    <footer className="bg-black h-[60px] flex items-center">
      <div className="container w-full flex items-center justify-between h-full">
        <p className="font-mono text-[11px] tracking-[0.08em] text-grey">
          PROJECT KAENN&nbsp;&nbsp;—&nbsp;&nbsp;EXCLUSIVE 1-OF-1 DIGITAL VAULT
        </p>
        <p className="font-mono text-[11px] tracking-[0.08em] text-white hidden md:block">
          05 AVAILABLE&nbsp;&nbsp;/&nbsp;&nbsp;01 SOLD&nbsp;&nbsp;·&nbsp;&nbsp;JAKARTA, ID
        </p>
      </div>
    </footer>
  );
}
```

- [ ] **Step 3: Create App.jsx with layout**

```jsx
// frontend/src/App.jsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import ListingDetail from './pages/ListingDetail';
import Checkout from './pages/Checkout';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Router>
      <div className="min-h-[100dvh] flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/listings/:slug" element={<ListingDetail />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}
```

- [ ] **Step 4: Create stub pages**

Create minimal stubs for Home, Catalog, ListingDetail, Checkout, NotFound so routing works:

```jsx
// frontend/src/pages/Home.jsx
export default function Home() {
  return <div className="container py-16">Home page</div>;
}
// ... similar stubs for others
```

- [ ] **Step 5: Verify**

```bash
npm run dev
# Visit http://localhost:5173 — Navbar + Footer render, routing works
```

- [ ] **Step 6: Commit**

```bash
git add frontend/src/components/layout/ frontend/src/App.jsx frontend/src/pages/
git commit -m "feat(frontend): Navbar, Footer, App layout with routing"
```

---

### Task 5: Home Page

**Files:**
- Create: `frontend/src/pages/Home.jsx` (replace stub)

**Interfaces:**
- Consumes: `useFeaturedListing`, `Navbar`, `Footer`
- Produces: Full home page layout matching figcraft

- [ ] **Step 1: Implement Home**

Structure (from figcraft):
```
Hero Section:
  - Eyebrow: "VAULT CATALOG" with red dot
  - Headline: "Curated digital products engineered for production." (44px, -2 letter-spacing)
  - Subtitle: "Every web application..." (15px, #5A6160)
  - Swiss Rule: 96px wide, 2px tall, black
  - CTA Row: "Browse Vault" (black bg, white text) + "All Listings" (outlined)
  - Micro Spec Strip: "Exclusive · Full source · No recurring fee"

Featured Card (if available):
  - Full-width card with image placeholder + body
  - Body: eyebrow "DIGITAL PRODUCTS", title, description, price row, meta row

Category Pills:
  - Horizontal row, wrap on mobile
  - Active pill: blue bg (#0033A0), white text
  - Inactive: white bg, border, black text
```

- [ ] **Step 2: Verify**

```bash
# Visit http://localhost:5173
# Check: hero renders, featured card appears, category pills visible
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/pages/Home.jsx
git commit -m "feat(frontend): home page with hero, featured card, category pills"
```

---

### Task 6: Catalog Page

**Files:**
- Create: `frontend/src/pages/Catalog.jsx` (replace stub)
- Create: `frontend/src/components/ListingCard.jsx`
- Create: `frontend/src/components/CategoryPills.jsx`
- Create: `frontend/src/components/FilterBar.jsx`

**Interfaces:**
- Consumes: `useListings`
- Produces: Full catalog with filter/sort

- [ ] **Step 1: Implement CategoryPills**

```jsx
// frontend/src/components/CategoryPills.jsx
const CATEGORIES = [
  { key: 'all', label: 'All' },
  { key: 'f_and_b', label: 'F&B' },
  { key: 'e_commerce', label: 'E-Commerce' },
  { key: 'landing_page', label: 'Landing Page' },
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'saas', label: 'SaaS' },
  { key: 'portfolio', label: 'Portfolio' },
];

export default function CategoryPills({ active, onChange }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {CATEGORIES.map(cat => (
        <button
          key={cat.key}
          onClick={() => onChange(cat.key)}
          className={`px-3 py-1.5 text-[11px] font-medium rounded-[2px] transition-colors border ${
            active === cat.key
              ? 'bg-black text-white border-black'
              : 'bg-white text-black border-[#E2E4E4] hover:border-black'
          }`}
        >
          {cat.label}
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Implement FilterBar**

```jsx
// frontend/src/components/FilterBar.jsx
import CategoryPills from './CategoryPills';

const SORTS = [
  { key: 'newest', label: 'Terbaru' },
  { key: 'price', label: 'Harga' },
  { key: 'status', label: 'Status' },
];

export default function FilterBar({ activeCategory, onCategoryChange, activeSort, onSortChange }) {
  return (
    <div className="flex flex-col gap-3 p-4 bg-white border border-[#E2E4E4]">
      <div className="flex items-center gap-2">
        <span className="font-mono text-[10px] tracking-widest text-grey">SORT:</span>
        {SORTS.map(s => (
          <button
            key={s.key}
            onClick={() => onSortChange(s.key)}
            className={`px-3 py-1.5 text-[11px] font-medium rounded-[2px] transition-colors ${
              activeSort === s.key
                ? 'bg-light-grey border border-black'
                : 'border border-[#E2E4E4] hover:border-black'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <CategoryPills active={activeCategory} onChange={onCategoryChange} />
    </div>
  );
}
```

- [ ] **Step 3: Implement ListingCard**

```jsx
// frontend/src/components/ListingCard.jsx
import { Link } from 'react-router-dom';

export default function ListingCard({ listing }) {
  const isSold = listing.status === 'sold';
  return (
    <Link
      to={`/listings/${listing.slug}`}
      className={`block w-full bg-white border border-${isSold ? 'border-grey' : 'border-[#E2E4E4]'} rounded-[2px] overflow-hidden hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)] transition-shadow ${isSold ? 'opacity-60' : ''}`}
    >
      <div className="aspect-[2/1] bg-light-grey flex items-center justify-center p-4 border-b border-[#E2E4E4]">
        <div className="w-full h-full bg-[#D9D9D9] rounded-[2px]" />
      </div>
      <div className="p-4">
        <p className="font-mono text-[10px] tracking-widest text-grey uppercase">{listing.category.replace(/_/g, ' ')}</p>
        <h3 className="font-bold text-lg mt-1">{listing.title}</h3>
        <div className="flex items-center justify-between mt-3">
          <p className="font-bold text-base">Rp {Math.floor(listing.price_cents / 1000).toLocaleString()}</p>
          <p className={`text-[11px] font-medium ${isSold ? 'text-grey' : 'text-black'}`}>
            {isSold ? 'SOLD / DELISTED' : 'Available'}
          </p>
        </div>
        <p className="text-[11px] text-grey mt-2">Exclusive License · Full Source</p>
      </div>
    </Link>
  );
}
```

- [ ] **Step 4: Implement Catalog page**

```jsx
// frontend/src/pages/Catalog.jsx
import { useState, useMemo } from 'react';
import FilterBar from '../components/FilterBar';
import ListingCard from '../components/ListingCard';
import { useListings } from '../hooks/useListings';

export default function Catalog() {
  const { listings, loading, error } = useListings();
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeSort, setActiveSort] = useState('newest');

  const filtered = useMemo(() => {
    let result = listings;
    if (activeCategory !== 'all') {
      result = result.filter(l => l.category === activeCategory);
    }
    // Sort logic
    if (activeSort === 'price') {
      result = [...result].sort((a, b) => a.price_cents - b.price_cents);
    }
    return result;
  }, [listings, activeCategory, activeSort]);

  if (loading) return <div className="container py-16">Loading…</div>;
  if (error) return <div className="container py-16 text-primary">Error: {error}</div>;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="p-6 border-b border-[#E2E4E4]">
        <p className="font-mono text-[10px] tracking-widest text-grey">VAULT CATALOG / EDITION 2026</p>
        <h1 className="text-3xl font-bold tracking-tight mt-1">All Curated Projects</h1>
        <p className="font-mono text-[11px] font-bold mt-3">{listings.filter(l => l.status === 'available').length} AVAILABLE · {listings.filter(l => l.status === 'sold').length} SOLD / DELISTED</p>
      </header>

      <FilterBar
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        activeSort={activeSort}
        onSortChange={setActiveSort}
      />

      {/* Grid — asymmetric on desktop, single column mobile */}
      <div className="container py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {filtered.map((listing, i) => (
            <div key={listing.id} className={i === 0 ? 'md:col-span-7' : 'md:col-span-5'}>
              <ListingCard listing={listing} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Verify**

```bash
# Visit /catalog — listings render, filter pills work, sort works
```

- [ ] **Step 6: Commit**

```bash
git add frontend/src/pages/Catalog.jsx frontend/src/components/
git commit -m "feat(frontend): catalog page with filter, sort, listing cards"
```

---

### Task 7: Listing Detail Page

**Files:**
- Create: `frontend/src/pages/ListingDetail.jsx` (replace stub)

**Interfaces:**
- Consumes: API `GET /listings/{slug}`
- Produces: Detail page with gallery, specs, purchase panel

- [ ] **Step 1: Implement ListingDetail**

```
Layout:
  Breadcrumb: "Vault / Landing Page / PK-041 ArkaLand Living"
  Gallery: full-width image placeholder + thumbnails
  Tabs: Overview | License | Specs
  Purchase Panel (sticky on desktop, stacked on mobile):
    - Badge row: "1-OF-1" "Full Source" "Commercial OK"
    - Title block: category, title, subtitle
    - Price block: label + value + note
    - CTA: "Claim Exclusive License" (black) + "Ask a Question" (outlined)
    - Warning box: red bg, "After purchase, this listing is permanently delisted."
    - Meta list: License type, Delivery
```

- [ ] **Step 2: Verify**

```bash
# Visit /listings/arka-land-living — detail page renders, CTA works
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/pages/ListingDetail.jsx
git commit -m "feat(frontend): listing detail page with purchase panel"
```

---

### Task 8: Checkout Page

**Files:**
- Create: `frontend/src/pages/Checkout.jsx` (replace stub)
- Create: `frontend/src/components/CheckoutForm.jsx`

**Interfaces:**
- Consumes: `POST /api/checkout`
- Produces: Checkout form + order summary

- [ ] **Step 1: Implement CheckoutForm**

```
Fields:
  - Full Name (input)
  - Delivery Email (input)
  - Payment Method: QRIS / Instant Bank Transfer (radio)
  - CTA: "Complete Exclusive Purchase — Rp 450.000"

Order Summary Card:
  - Eyebrow: "ORDER SUMMARY"
  - Product mini: thumbnail + title + "Exclusive 1-of-1 License"
  - Divider
  - Total Row: "Total Amount" + "Rp 450.000"
```

- [ ] **Step 2: Verify**

```bash
# Visit /checkout — form renders, submit hits API
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/pages/Checkout.jsx frontend/src/components/CheckoutForm.jsx
git commit -m "feat(frontend): checkout page with form + order summary"
```

---

### Task 9: NotFound + Mobile Responsive Pass

**Files:**
- Create: `frontend/src/pages/NotFound.jsx`
- Modify: all pages for responsive

- [ ] **Step 1: Implement NotFound**

```jsx
export default function NotFound() {
  return (
    <div className="container py-24 text-center">
      <p className="font-mono text-[11px] tracking-widest text-grey">404</p>
      <h1 className="text-4xl font-bold mt-2">Page not found</h1>
      <a href="/" className="inline-block mt-6 px-5 py-2.5 bg-black text-white font-mono text-[12px] rounded-[2px]">
        Return to Vault
      </a>
    </div>
  );
}
```

- [ ] **Step 2: Responsive pass**

Check all pages at 375px, 768px, 1280px. Fix:
- Navbar: hamburger on mobile, full on desktop
- Hero: single column on mobile, asymmetric grid on desktop
- Catalog grid: 1 column mobile, 12-col asymmetric desktop
- Detail: stacked on mobile, 2-col on desktop
- Checkout: stacked on mobile, 2-col on desktop

- [ ] **Step 3: Verify**

```bash
# Resize browser, check all breakpoints
```

- [ ] **Step 4: Commit**

```bash
git add frontend/
git commit -m "feat(frontend): 404 page + mobile responsive pass"
```

---

### Task 10: Vite Dev Proxy + Final Integration

**Files:**
- Modify: `frontend/vite.config.js`
- Modify: `server/` config for CORS

**Interfaces:**
- Produces: Vite dev proxy to avoid CORS in dev

- [ ] **Step 1: Add Vite proxy**

```js
// frontend/vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
});
```

Update `frontend/src/api/client.js`:
```js
const api = axios.create({
  baseURL: import.meta.env.DEV ? '/api' : import.meta.env.VITE_API_URL,
  headers: { 'Content-Type': 'application/json' },
});
```

- [ ] **Step 2: Verify end-to-end**

```bash
# Terminal 1: cd server && php artisan serve
# Terminal 2: cd frontend && npm run dev
# Visit http://localhost:5173
# Click through: Home → Catalog → Listing Detail → Checkout
# Check console for no CORS errors
```

- [ ] **Step 3: Commit**

```bash
git add frontend/vite.config.js frontend/src/api/client.js
git commit -m "feat: vite dev proxy for API, final integration"
```
