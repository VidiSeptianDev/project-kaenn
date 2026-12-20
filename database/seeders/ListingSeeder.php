<?php

namespace Database\Seeders;

use App\Models\Listing;
use Illuminate\Database\Seeder;

class ListingSeeder extends Seeder
{
    public function run(): void
    {
        $listings = [
            [
                'slug' => 'arka-land-living',
                'title' => 'ArkaLand Living',
                'subtitle' => 'Editorial Real Estate Website',
                'category' => 'landing_page',
                'item_id' => 'PK-041',
                'description' => 'A minimalist landing page template for real estate and property brands. Clean Swiss typography, flexible grid, production-ready code.',
                'price_cents' => 149999,
                'original_price_cents' => 399000,
                'tech_stack' => ['Next.js', 'Vite', 'Tailwind'],
                'preview_url' => null,
                'demo_url' => null,
                'github_url' => null,
                'status' => 'available',
                'featured' => true,
                'published' => true,
                'preview_width' => 1440,
                'preview_height' => 900,
            ],
            [
                'slug' => 'kopi-tani-roasters',
                'title' => 'Kopi Tani Roasters',
                'subtitle' => 'F&B Landing Page',
                'category' => 'f_and_b',
                'item_id' => 'PK-022',
                'description' => 'F&B landing page for artisan coffee roasters. Brew guides, wholesale portal, single-origin story.',
                'price_cents' => 280000,
                'original_price_cents' => null,
                'tech_stack' => ['Laravel', 'React', 'Tailwind'],
                'preview_url' => null,
                'demo_url' => null,
                'github_url' => null,
                'status' => 'available',
                'featured' => false,
                'published' => true,
            ],
            [
                'slug' => 'sora-ledger',
                'title' => 'Sora Ledger',
                'subtitle' => 'Finance Dashboard',
                'category' => 'dashboard',
                'item_id' => 'PK-031',
                'description' => 'Finance dashboard template for SaaS billing. Revenue analytics, MRR tracking, invoice management.',
                'price_cents' => 380000,
                'original_price_cents' => null,
                'tech_stack' => ['Laravel', 'React', 'Recharts'],
                'preview_url' => null,
                'demo_url' => null,
                'github_url' => null,
                'status' => 'available',
                'featured' => false,
                'published' => true,
            ],
            [
                'slug' => 'nocturne-studio',
                'title' => 'Nocturne Studio',
                'subtitle' => 'Portfolio Website',
                'category' => 'portfolio',
                'item_id' => 'PK-012',
                'description' => 'Dark-mode portfolio for creative studios. Case study sections, work gallery, contact flow.',
                'price_cents' => 340000,
                'original_price_cents' => null,
                'tech_stack' => ['Laravel', 'React', 'Framer Motion'],
                'preview_url' => null,
                'demo_url' => null,
                'github_url' => null,
                'status' => 'sold',
                'featured' => false,
                'published' => true,
                'delisted_at' => now(),
            ],
            [
                'slug' => 'bentoflow-saas',
                'title' => 'BentoFlow SaaS',
                'subtitle' => 'SaaS Dashboard',
                'category' => 'saas',
                'item_id' => 'PK-055',
                'description' => 'Bento-grid SaaS landing + dashboard. Onboarding flow, team management, API keys panel.',
                'price_cents' => 520000,
                'original_price_cents' => null,
                'tech_stack' => ['Laravel', 'React', 'TanStack Query'],
                'preview_url' => null,
                'demo_url' => null,
                'github_url' => null,
                'status' => 'available',
                'featured' => false,
                'published' => true,
            ],
            [
                'slug' => 'rasa-botanica',
                'title' => 'Rasa Botanica',
                'subtitle' => 'E-commerce Storefront',
                'category' => 'e_commerce',
                'item_id' => 'PK-061',
                'description' => 'Botanical e-commerce storefront. Product cards, cart, checkout, order tracking.',
                'price_cents' => 290000,
                'original_price_cents' => null,
                'tech_stack' => ['Laravel', 'React', 'Stripe'],
                'preview_url' => null,
                'demo_url' => null,
                'github_url' => null,
                'status' => 'available',
                'featured' => false,
                'published' => true,
            ],
        ];

        foreach ($listings as $l) {
            Listing::updateOrCreate(['slug' => $l['slug']], $l);
        }
    }
}
