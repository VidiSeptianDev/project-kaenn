<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Listing extends Model
{
    use HasUuids;

    protected $fillable = [
        'slug',
        'title',
        'subtitle',
        'category',
        'item_id',
        'description',
        'price_cents',
        'original_price_cents',
        'currency',
        'tech_stack',
        'status',
        'featured',
        'preview_url',
        'preview_urls',
        'preview_width',
        'preview_height',
        'demo_url',
        'github_url',
        'published',
        'delisted_at',
    ];

    protected $casts = [
        'featured' => 'boolean',
        'published' => 'boolean',
        'delisted_at' => 'datetime',
        'tech_stack' => 'array',
        'preview_urls' => 'array',
    ];

    protected $hidden = [
        'github_url',
    ];
}
