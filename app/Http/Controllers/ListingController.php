<?php

namespace App\Http\Controllers;

use App\Models\Listing;
use Illuminate\Http\JsonResponse;

class ListingController extends Controller
{
    public function index(): JsonResponse
    {
        $listings = Listing::query()
            ->where('published', true)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($listings);
    }

    public function featured(): JsonResponse
    {
        $listing = Listing::query()
            ->where('published', true)
            ->where('featured', true)
            ->where('status', 'available')
            ->latest()
            ->first();

        if (! $listing) {
            $listing = Listing::query()
                ->where('published', true)
                ->where('status', 'available')
                ->latest()
                ->first();
        }

        return response()->json($listing);
    }

    public function show(string $slug): JsonResponse
    {
        $listing = Listing::where('slug', $slug)
            ->where('published', true)
            ->firstOrFail();

        return response()->json([
            ...$listing->toArray(),
            'wa_link' => sprintf(
                'https://wa.me/%s?text=%s',
                config('services.whatsapp.number'),
                rawurlencode(sprintf('Halo, saya mau beli listing: %s (%s)', $listing->title, $listing->slug))
            ),
        ]);
    }

    public function categories(): JsonResponse
    {
        return response()->json([
            'f_and_b',
            'e_commerce',
            'landing_page',
            'dashboard',
            'saas',
            'portfolio',
            'business_website',
        ]);
    }
}
