import { useEffect, useRef, useState } from 'react';
import { useListings } from '../hooks/useListings';
import { Link, useSearchParams } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { formatMoney, getDiscount, imageUrl } from '../utils/format';

gsap.registerPlugin(ScrollTrigger);

const CATEGORY_LABELS = {
  f_and_b: 'F&B',
  e_commerce: 'E-Commerce',
  landing_page: 'Landing Page',
  dashboard: 'Dashboard',
  saas: 'SaaS',
  portfolio: 'Portfolio',
  business_website: 'Business Website',
};

function CatalogCardSkeleton() {
  const bar = 'rounded bg-[#E9EBEC] animate-pulse motion-reduce:animate-none';
  return (
    <div className="catalog-card group block w-full bg-white border border-[#E5E7EB] rounded-md overflow-hidden">
      <div className="relative w-full aspect-[16/10] bg-light-grey overflow-hidden border-b border-[#E5E7EB]">
        <div className="absolute inset-0 w-full h-full animate-pulse motion-reduce:animate-none bg-[#E9EBEC]" />
      </div>
      <div className="p-4 flex flex-col gap-2 h-[120px]">
        <div className={`h-2.5 w-20 ${bar}`} />
        <div className={`h-6 w-3/4 ${bar}`} />
        <div className="flex items-center justify-between mt-auto">
          <div className={`h-5 w-24 ${bar}`} />
          <div className={`h-4 w-16 ${bar}`} />
        </div>
      </div>
    </div>
  );
}

export default function Catalog() {
  const { listings, loading, error } = useListings();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'all';
  const [activeSort, setActiveSort] = useState('newest');
  const rootRef = useRef(null);
  const gridRef = useRef(null);

  const categories = [...new Set(listings.map(l => l.category).filter(Boolean))];
  const availableCount = listings.filter(l => l.status === 'available').length;
  const soldCount = listings.filter(l => l.status === 'sold').length;

  const visible = listings
    .filter(l => activeCategory === 'all' || l.category === activeCategory)
    .filter(l => l.status !== 'sold') // <-- filter sold
    .sort((a, b) => {
      if (activeSort === 'price') return a.price_cents - b.price_cents;
      if (activeSort === 'status') return (a.status === 'sold' ? 1 : 0) - (b.status === 'sold' ? 1 : 0);
      return new Date(b.created_at) - new Date(a.created_at);
    });

  const setCategory = (cat) => {
    if (cat === 'all') setSearchParams({});
    else setSearchParams({ category: cat });
  };

  useEffect(() => {
    if (loading) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('.catalog-head > *', {
        y: 24,
        autoAlpha: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
      });
    }, rootRef);

    return () => ctx.revert();
  }, [loading]);

  useEffect(() => {
    if (loading || visible.length === 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('.catalog-card', {
        y: 48,
        autoAlpha: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: {
          trigger: gridRef.current,
          start: 'top 78%',
          once: true,
        },
      });
    }, rootRef);

    ScrollTrigger.refresh();

    return () => ctx.revert();
  }, [loading, activeCategory, activeSort, listings.length]);

  if (loading) return <div className="container py-16 font-mono text-xs text-[#5A6160]">Loading...</div>;
  if (error) return <div className="container py-16 text-primary font-mono text-xs">Error: {error}</div>;

  return (
    <div ref={rootRef} className="min-h-screen">
      {/* Header */}
      <header className="catalog-head border-b border-[#E5E7EB]">
        <div className="container py-8">
          <p className="font-mono text-[10px] tracking-widest text-[#5A6160]">VAULT CATALOG / EDITION 2026</p>
          <h1 className="text-3xl font-bold tracking-tight mt-1">All Curated Projects</h1>
          <p className="font-mono text-[11px] font-bold mt-3">
            {availableCount} AVAILABLE · {soldCount} SOLD / DELISTED
          </p>
        </div>
      </header>

      {/* Category + Sort Bar */}
      <div className="border-b border-[#E5E7EB]">
        <div className="container py-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] tracking-widest text-[#5A6160] mr-1">BROWSE BY</span>
            <button
              onClick={() => setCategory('all')}
              className={`px-3.5 py-1.5 font-mono text-[11px] rounded-full border transition-colors duration-200 ${
                activeCategory === 'all'
                  ? 'bg-black text-white border-transparent'
                  : 'border-[#E5E7EB] text-black hover:border-[#1A1A1A]/30 hover:bg-light-grey'
              }`}
            >
              All
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 font-mono text-[11px] rounded-full border transition-colors duration-200 ${
                  activeCategory === cat
                    ? 'bg-black text-white border-transparent'
                    : 'border-[#E5E7EB] text-black hover:border-[#1A1A1A]/30 hover:bg-light-grey'
                }`}
              >
                {CATEGORY_LABELS[cat] || cat.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] tracking-widest text-[#5A6160]">SORT:</span>
            {['newest', 'price', 'status'].map(s => (
              <button
                key={s}
                onClick={() => setActiveSort(s)}
                className={`px-3 py-1.5 text-[11px] font-medium rounded border transition-colors duration-200 ${
                  activeSort === s
                    ? 'bg-light-grey border-[#1A1A1A]/30 text-black'
                    : 'border-[#E5E7EB] text-black hover:border-[#1A1A1A]/30'
                }`}
              >
                {s.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="container py-10" ref={gridRef}>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CatalogCardSkeleton />
            <CatalogCardSkeleton />
            <CatalogCardSkeleton />
            <CatalogCardSkeleton />
          </div>
        ) : visible.length === 0 ? (
          <div className="p-12 border border-dashed border-[#E5E7EB] rounded-md text-center font-mono text-xs text-[#5A6160]">
            No projects in this category.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {visible.map((listing) => {
              const discount = getDiscount(listing);
              return (
              <div key={listing.id} className="catalog-card min-w-0 flex flex-col">
                <Link
                  to={`/listings/${listing.slug}`}
                  className={`group flex flex-col h-full w-full bg-white border border-[#E5E7EB] rounded-md overflow-hidden transition-all duration-300 hover:border-[#1A1A1A]/30 hover:shadow-[0_6px_16px_rgba(0,0,0,0.06)] hover:-translate-y-1 ${
                    listing.status === 'sold' ? 'opacity-60' : ''
                  }`}
                >
                  <div className="relative w-full aspect-[16/10] bg-light-grey overflow-hidden border-b border-[#E5E7EB]">
                    {listing.preview_url ? (
                      <img
                        src={imageUrl(listing.preview_url)}
                        alt={listing.title}
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#D9D9D9]">
                        <h2 className="text-xl font-bold tracking-tight opacity-20">{listing.title}</h2>
                      </div>
                    )}
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <p className="font-mono text-[10px] tracking-widest text-[#5A6160] uppercase">
                      {CATEGORY_LABELS[listing.category] || listing.category.replace(/_/g, ' ')}
                    </p>
                    <h3 className="font-bold text-lg mt-1 h-7 leading-7 truncate">{listing.title}</h3>
                    
                    <div className="mt-auto pt-4">
                      <div className="flex items-center justify-between gap-2 h-[24px]">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-bold text-base">{formatMoney(listing.price_cents, listing.currency)}</p>
                          {discount && (
                            <>
                              <p className="font-mono text-[11px] text-[#5A6160] line-through">{formatMoney(listing.original_price_cents, listing.currency)}</p>
                              <span className="px-1.5 py-0.5 bg-primary/10 text-primary font-mono text-[10px] font-bold rounded">-{discount.percent}%</span>
                            </>
                          )}
                        </div>
                        <p className={`text-[11px] font-medium whitespace-nowrap ${listing.status === 'sold' ? 'text-[#5A6160]' : 'text-black'}`}>
                          {listing.status === 'sold' ? 'SOLD / DELISTED' : 'Available'}
                        </p>
                      </div>
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#F3F4F6]">
                        <p className="text-[11px] text-[#5A6160]">Exclusive License · Full Source</p>
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-black group-hover:text-primary transition-colors">
                          Details <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
