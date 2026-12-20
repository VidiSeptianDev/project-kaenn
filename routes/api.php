<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ListingController;
use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\ListingController as AdminListingController;
use App\Http\Requests\CheckoutRequest;

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

Route::post('/admin/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->prefix('admin')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    Route::get('/listings', [AdminListingController::class, 'index']);
    Route::post('/listings', [AdminListingController::class, 'store']);
    Route::put('/listings/{id}', [AdminListingController::class, 'update']);
    Route::delete('/listings/{id}', [AdminListingController::class, 'destroy']);
});

Route::get('/listings', [ListingController::class, 'index']);
Route::get('/listings/featured', [ListingController::class, 'featured']);
Route::get('/listings/{slug}', [ListingController::class, 'show']);
Route::get('/categories', [ListingController::class, 'categories']);

Route::post('/checkout', function (CheckoutRequest $request) {
    $listing = \App\Models\Listing::where('slug', $request->validated('listing_slug'))
        ->where('published', true)
        ->firstOrFail();
    if ($listing->status !== 'available') {
        abort(400, 'Listing is not available.');
    }

    $message = sprintf(
        "Halo, saya mau beli listing: %s (%s)\n\nNama: %s\nEmail: %s\nMetode Bayar: %s",
        $listing->title,
        $listing->slug,
        $request->validated('full_name'),
        $request->validated('email'),
        $request->validated('payment_method')
    );
    if ($request->validated('notes')) {
        $message .= "\nCatatan: " . $request->validated('notes');
    }

    return response()->json([
        'wa_link' => "https://wa.me/" . config('services.whatsapp.number') . "?text=" . rawurlencode($message),
        'listing' => $listing,
    ]);
});
