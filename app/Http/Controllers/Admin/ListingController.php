<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Listing;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\Drivers\Gd\Driver as GdDriver;
use Intervention\Image\ImageManager;
use RuntimeException;

class ListingController extends Controller
{
    public function index(): JsonResponse
    {
        $listings = \Illuminate\Support\Facades\DB::transaction(fn () => Listing::query()
            ->orderBy('created_at', 'desc')
            ->get()
            ->makeVisible('github_url'));

        return response()->json($listings);
    }

    public function store(Request $request): JsonResponse
    {
        return \Illuminate\Support\Facades\DB::transaction(function () use ($request) {
            $data = $this->validateData($request);

            $data['slug'] = $this->resolveSlug($request->input('slug'), $data['title']);
            if (empty($data['item_id'])) {
                $latest = Listing::query()->orderByRaw('CAST(SUBSTRING(item_id, 4) AS UNSIGNED) DESC')->first();
                $nextNumber = 1;
                if ($latest && preg_match('/PK-(\d+)/', $latest->item_id, $matches)) {
                    $nextNumber = (int) $matches[1] + 1;
                }
                $data['item_id'] = 'PK-' . str_pad($nextNumber, 2, '0', STR_PAD_LEFT);
            }
            $data['currency'] = ! empty($data['currency']) ? $data['currency'] : 'IDR';
            $data = $this->normalizeTechStack($data);
            $data = $this->normalizeDiscount($data);
            $data = $this->handleThumbnail($request, $data);

            if (($data['status'] ?? 'available') === 'sold') {
                $data['delisted_at'] = now();
            } else {
                $data['delisted_at'] = null;
            }

            $listing = Listing::create($data);

            return response()->json($listing->makeVisible('github_url'), 201);
        });
    }

    public function update(Request $request, string $id): JsonResponse
    {
        return \Illuminate\Support\Facades\DB::transaction(function () use ($request, $id) {
            $listing = Listing::findOrFail($id);
            $oldPaths = $this->storedPaths($listing);

            $data = $this->validateData($request, $listing->id);

            $data['slug'] = $this->resolveSlug($request->input('slug'), $data['title'], $listing->id);
            if (array_key_exists('currency', $data)) {
                $data['currency'] = $data['currency'] ?: 'IDR';
            }
            $data = $this->normalizeTechStack($data);
            $data = $this->normalizeDiscount($data);
            $data = $this->handleThumbnail($request, $data);

            $status = $data['status'] ?? $listing->status;
            if ($status === 'sold') {
                $data['delisted_at'] = $listing->delisted_at ?? now();
            } else {
                $data['delisted_at'] = null;
            }

            $listing->update($data);
            $listing = $listing->fresh();

            $this->deleteRemovedFiles($oldPaths, $this->storedPaths($listing));

            return response()->json($listing->makeVisible('github_url'));
        });
    }

    public function destroy(string $id): JsonResponse
    {
        return \Illuminate\Support\Facades\DB::transaction(function () use ($id) {
            $listing = Listing::findOrFail($id);
            $paths = $this->storedPaths($listing);

            $listing->delete();

            foreach ($paths as $path) {
                $this->deleteStoredFile($path);
            }

            return response()->json(['message' => 'Listing deleted.']);
        });
    }

    private function validateData(Request $request, ?string $ignoreId = null): array
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255'],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'category' => ['required', 'string', 'max:100'],
            'item_id' => [
                'nullable',
                'string',
                'max:50',
                \Illuminate\Validation\Rule::unique('listings', 'item_id')->ignore($ignoreId)
            ],
            'description' => ['nullable', 'string'],
            'price_cents' => ['required', 'integer', 'min:0'],
            'original_price_cents' => ['nullable', 'integer', 'min:0'],
            'currency' => ['nullable', 'string', 'in:IDR,USD,SGD,MYR,EUR,JPY,GBP,AUD'],
            'tech_stack' => ['nullable'],
            'preview_url' => ['nullable', 'string', 'max:2048'],
            'preview_urls' => ['nullable'],
            'demo_url' => ['nullable', 'string', 'max:2048'],
            'github_url' => ['nullable', 'string', 'max:2048'],
            'status' => ['nullable', 'in:available,sold'],
            'featured' => ['nullable', 'boolean'],
            'published' => ['nullable', 'boolean'],
            'thumbnail' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'thumbnails' => ['nullable', 'array'],
            'thumbnails.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        // Accept "thumbnail_url" sent by the React form as the preview_url alias.
        if ($request->filled('thumbnail_url') && empty($data['preview_url'])) {
            $data['preview_url'] = $request->input('thumbnail_url');
        }

        return $data;
    }

    private function resolveSlug(?string $provided, string $title, ?string $ignoreId = null): string
    {
        $base = Str::slug($provided ?: $title);
        if ($base === '') {
            $base = 'listing';
        }
        $slug = $base;
        $i = 2;

        while (
            Listing::where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = $base . '-' . $i++;
        }

        return $slug;
    }

    private function normalizeTechStack(array $data): array
    {
        if (array_key_exists('tech_stack', $data)) {
            $raw = $data['tech_stack'];
            if (is_string($raw)) {
                $raw = array_values(array_filter(array_map('trim', explode(',', $raw))));
            }
            $data['tech_stack'] = is_array($raw) ? array_values($raw) : [];
        }

        return $data;
    }

    private function normalizeDiscount(array $data): array
    {
        // A discount only exists when the normal price is above the selling price.
        if (array_key_exists('original_price_cents', $data)) {
            $original = $data['original_price_cents'];
            if ($original === null || $original === '' || (int) $original <= (int) ($data['price_cents'] ?? 0)) {
                $data['original_price_cents'] = null;
            }
        }

        return $data;
    }

    private function handleThumbnail(Request $request, array $data): array
    {
        $urls = null;
        if (array_key_exists('preview_urls', $data)) {
            $raw = $data['preview_urls'];
            if (is_string($raw)) {
                $decoded = json_decode($raw, true);
                $raw = is_array($decoded) ? $decoded : preg_split('/[\r\n,]+/', $raw);
            }
            $urls = is_array($raw) ? array_values(array_filter(array_map('trim', $raw))) : [];
            if (! $urls && ! empty($data['preview_url'])) {
                $urls = [$data['preview_url']];
            }
        } elseif (array_key_exists('preview_url', $data)) {
            $urls = $data['preview_url'] ? [$data['preview_url']] : [];
        }

        $files = [];
        if ($request->hasFile('thumbnail')) {
            $files[] = $request->file('thumbnail');
        }
        if ($request->hasFile('thumbnails')) {
            $files = array_merge($files, array_filter((array) $request->file('thumbnails', [])));
        }

        if ($files) {
            $urls = $urls ?? [];
            foreach ($files as $file) {
                if (! $file instanceof UploadedFile || ! $file->isValid()) {
                    continue;
                }
                $urls[] = $this->storeImageAsWebp($file);
            }
        }

        if ($urls !== null) {
            $urls = array_values(array_filter(array_map(
                fn ($path) => is_string($path) ? trim($path) : '',
                $urls
            )));
            $data['preview_urls'] = $urls;
            $data['preview_url'] = $urls[0] ?? null;
        }

        unset($data['thumbnail'], $data['thumbnails']);

        return $data;
    }

    private function storeImageAsWebp(UploadedFile $file): string
    {
        $manager = new ImageManager(new GdDriver());
        $image = $manager->read($file->getRealPath());
        $image = $image->scaleDown(width: 1280);
        $encoded = $image->toWebp(quality: 80);

        $path = 'listings/' . Str::uuid() . '.webp';
        if (! Storage::disk('public')->put($path, $encoded->toString())) {
            throw new RuntimeException('Failed to store uploaded image.');
        }

        return $path;
    }

    private function storedPaths(Listing $listing): array
    {
        $paths = is_array($listing->preview_urls) ? $listing->preview_urls : [];
        if ($listing->preview_url) {
            $paths[] = $listing->preview_url;
        }

        return array_values(array_unique(array_filter(array_map(
            fn ($path) => is_string($path) ? trim($path) : '',
            $paths
        ))));
    }

    private function deleteRemovedFiles(array $oldPaths, array $newPaths): void
    {
        foreach (array_diff($oldPaths, $newPaths) as $path) {
            $this->deleteStoredFile($path);
        }
    }

    private function deleteStoredFile(string $path): void
    {
        if (str_contains($path, '..') || str_contains($path, "\0")) {
            return;
        }

        // Legacy uploads from before the WebP pipeline still live in public/uploads.
        if (str_starts_with($path, '/uploads/')) {
            $baseDir = realpath(public_path('uploads'));
            $file = realpath(public_path(ltrim($path, '/')));
            if ($baseDir && $file && str_starts_with($file, $baseDir) && is_file($file)) {
                @unlink($file);
            }

            return;
        }

        if (str_starts_with($path, 'listings/') && !str_contains($path, '..')) {
            Storage::disk('public')->delete($path);
        }
    }
}
