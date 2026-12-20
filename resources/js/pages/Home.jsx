import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useFeaturedListing, useListings } from '../hooks/useListings';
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

const STEPS = [
  {
    n: '1',
    title: 'Inspect Live Demo',
    desc: 'Explore fully interactive live previews with realistic sample data. No login, no gate, no time limits. Click through every feature and verify the code quality yourself.',
  },
  {
    n: '2',
    title: 'Acquire Full IP & Source Code',
    desc: 'Secure complete ownership: full source code repository, all intellectual property rights, deployment configs, and documentation. What you buy is yours forever.',
  },
  {
    n: '3',
    title: 'Permanently Delisted',
    desc: 'Sold to one buyer only. The moment the transaction is confirmed, the project is marked SOLD and permanently removed from the active catalogue. No relistings.',
  },
];

const cardBase =
  'group flex w-full bg-white border border-[#E5E7EB] rounded-md overflow-hidden transition-all duration-300 hover:border-[#1A1A1A]/30 hover:shadow-[0_6px_16px_rgba(0,0,0,0.06)] hover:-translate-y-1';

function ListingCard({ listing, compact }) {
  const discount = getDiscount(listing);

  if (compact) {
    return (
      <Link to={`/listings/${listing.slug}`} className={`${cardBase} flex-row flex-1`}>
        <div className="w-[40%] shrink-0 bg-light-grey border-r border-[#E5E7EB] overflow-hidden flex items-stretch">
          {listing.preview_url ? (
            <img
              src={imageUrl(listing.preview_url)}
              alt={listing.title}
              loading="lazy"
              className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <span className="font-mono text-[10px] tracking-widest text-[#5A6160]">NO PREVIEW</span>
          )}
        </div>
        <div className="flex-1 px-6 py-5 flex flex-col justify-center gap-2 min-w-0">
          <p className="font-mono text-[10px] tracking-widest text-blue uppercase">
            {CATEGORY_LABELS[listing.category] || listing.category?.replace(/_/g, ' ')}
          </p>
          <h3 className="font-bold tracking-tight leading-snug text-xl line-clamp-2">{listing.title}</h3>
          <p className="text-[13px] leading-[20px] text-[#5A6160] line-clamp-1">{listing.subtitle || listing.description}</p>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 mt-1">
            <p className="font-bold tracking-tight text-2xl">{formatMoney(listing.price_cents, listing.currency)}</p>
            {discount && (
              <>
                <p className="font-mono text-[11px] text-[#5A6160] line-through">{formatMoney(listing.original_price_cents, listing.currency)}</p>
                <span className="px-1.5 py-0.5 bg-primary/10 text-primary font-mono text-[10px] font-bold rounded">-{discount.percent}%</span>
              </>
            )}
          </div>
          <div className="flex items-center justify-between mt-1 pt-3 border-t border-[#E5E7EB]">
            <span className="font-mono text-[9px] tracking-widest text-[#5A6160]">1-OF-1 EXCLUSIVE LICENSE</span>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-black group-hover:text-primary transition-colors whitespace-nowrap">
              Details <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/listings/${listing.slug}`} className={`${cardBase} flex-col h-full`}>
      <div className="aspect-[1904/961] bg-light-grey border-b border-[#E5E7EB] overflow-hidden flex items-center justify-center">
        {listing.preview_url ? (
          <img
            src={imageUrl(listing.preview_url)}
            alt={listing.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <span className="font-mono text-[10px] tracking-widest text-[#5A6160]">NO PREVIEW</span>
        )}
      </div>
      <div className="flex flex-col gap-3 flex-1 p-6">
        <p className="font-mono text-[10px] tracking-widest text-blue uppercase">
          {CATEGORY_LABELS[listing.category] || listing.category?.replace(/_/g, ' ')}
        </p>
        <h3 className="font-bold tracking-tight leading-snug text-xl">{listing.title}</h3>
        <p className="text-[13px] leading-[20px] text-[#5A6160] line-clamp-2">{listing.subtitle || listing.description}</p>
        {listing.tech_stack?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {listing.tech_stack.slice(0, 5).map(tech => (
              <span key={tech} className="px-2 py-0.5 bg-light-grey font-mono text-[10px] text-black rounded">
                {tech}
              </span>
            ))}
          </div>
        )}
        <div className="flex items-end justify-between mt-auto pt-3 border-t border-[#E5E7EB]">
          <div>
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <p className="font-bold tracking-tight text-2xl">{formatMoney(listing.price_cents, listing.currency)}</p>
              {discount && (
                <>
                  <p className="font-mono text-[11px] text-[#5A6160] line-through">{formatMoney(listing.original_price_cents, listing.currency)}</p>
                  <span className="px-1.5 py-0.5 bg-primary/10 text-primary font-mono text-[10px] font-bold rounded">-{discount.percent}%</span>
                </>
              )}
            </div>
            <p className="font-mono text-[9px] tracking-widest text-[#5A6160] mt-0.5">1-OF-1 EXCLUSIVE LICENSE</p>
          </div>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-black group-hover:text-primary transition-colors whitespace-nowrap">
            Details <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
          </span>
        </div>
      </div>
    </Link>
  );
}

function HeroFeaturedSkeleton() {
  const bar = 'rounded bg-[#E9EBEC] animate-pulse motion-reduce:animate-none';

  return (
    <div className="border border-[#E5E7EB] rounded-md overflow-hidden bg-white" aria-hidden="true">
      <div className="bg-light-grey aspect-[1904/961] animate-pulse motion-reduce:animate-none" />
      <div className="p-7 flex flex-col gap-4">
        <div className="flex items-center justify-between h-[17px]">
          <div className={`h-2.5 w-24 ${bar}`} />
          <div className={`h-2.5 w-12 ${bar}`} />
        </div>
        <div className={`h-[26px] w-3/5 ${bar}`} />
        <div className="flex items-center justify-between mt-4 h-[50px]">
          <div className="flex flex-col gap-2">
            <div className={`h-2.5 w-20 ${bar}`} />
            <div className={`h-6 w-36 ${bar}`} />
          </div>
          <div className={`h-[38px] w-[92px] ${bar}`} />
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { listing: featured, loading: featuredLoading } = useFeaturedListing();
  const { listings } = useListings();
  const rootRef = useRef(null);
  const howRef = useRef(null);
  const featuredRef = useRef(null);
  const ctaRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.hero-copy > *', {
        y: 32,
        autoAlpha: 0,
        duration: 0.65,
        stagger: 0.09,
        clearProps: 'transform,opacity,visibility',
      })
        .from(
          '.hero-browse > *',
          { y: 10, autoAlpha: 0, duration: 0.4, stagger: 0.04, clearProps: 'transform,opacity,visibility' },
          '-=0.25'
        );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!listings.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const howTl = gsap.timeline({
        scrollTrigger: { trigger: howRef.current, start: 'top 72%', once: true },
      });
      howTl
        .from('.how-heading', {
          y: 28,
          autoAlpha: 0,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
        })
        .from(
          '.how-card',
          {
            y: 48,
            autoAlpha: 0,
            duration: 0.75,
            stagger: 0.12,
            ease: 'power3.out',
            clearProps: 'transform,opacity,visibility',
          },
          '-=0.3'
        );

      const featuredTl = gsap.timeline({
        scrollTrigger: { trigger: featuredRef.current, start: 'top 72%', once: true },
      });
      featuredTl
        .from('.featured-heading', {
          y: 28,
          autoAlpha: 0,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
        })
        .from(
          '.featured-lead',
          {
            y: 52,
            autoAlpha: 0,
            duration: 0.8,
            ease: 'power3.out',
            clearProps: 'transform,opacity,visibility',
          },
          '-=0.25'
        );

      const ctaTl = gsap.timeline({
        scrollTrigger: { trigger: ctaRef.current, start: 'top 80%', once: true },
      });
      ctaTl.from('.cta-item', {
        y: 32,
        autoAlpha: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
      });
    }, rootRef);

    ScrollTrigger.refresh();

    return () => ctx.revert();
  }, [listings.length]);

  const categories = [...new Set(listings.map(l => l.category).filter(Boolean))];
  const showcase = [...listings]
    .filter(l => l.status === 'available')
    .sort((a, b) => Number(b.featured) - Number(a.featured) || new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 4);

  const featuredDiscount = getDiscount(featured);

  return (
    <div ref={rootRef} className="flex flex-col min-h-[calc(100dvh-56px)]">
      <div>
        {/* HERO SECTION */}
        <section className="container py-12 md:py-16 flex flex-col md:flex-row gap-12 md:items-center">
          {/* Left: Copy */}
          <div className="hero-copy w-full md:w-[50%] flex flex-col gap-6">
            <h1 className="text-[44px] leading-[48px] font-bold tracking-[-0.02em] text-black md:text-[60px] md:leading-[64px]">
              Curated digital products engineered for production.
            </h1>
            <p className="text-[15px] leading-[24px] text-[#5A6160] md:max-w-[520px]">
              Every web application, storefront, and SaaS starter in Project Kaenn is sold under a strict 1-of-1 exclusive license. One buyer acquires full source ownership — then the listing is permanently delisted from the vault.
            </p>
            <div className="w-[96px] h-[2px] bg-black" />
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/catalog"
                className="group flex items-center justify-center gap-2 px-7 py-3.5 bg-primary text-white text-[14px] font-bold tracking-[0.03em] rounded hover:opacity-90 active:scale-[0.98] transition-all duration-150"
              >
                Explore Catalog
                <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
              </Link>
            </div>
          </div>

          {/* Right: Featured Card */}
          <div className="hero-featured w-full md:w-[50%]">
            {featuredLoading ? (
              <HeroFeaturedSkeleton />
            ) : featured ? (
              <div className="group border border-[#E5E7EB] rounded-md overflow-hidden bg-white transition-all duration-300 hover:border-[#1A1A1A]/30 hover:shadow-[0_6px_16px_rgba(0,0,0,0.06)]">
                <div className="bg-light-grey aspect-[1904/961] relative flex items-center justify-center overflow-hidden">
                  {featured.preview_url ? (
                    <img
                      src={imageUrl(featured.preview_url)}
                      alt={featured.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <p className="font-mono text-[#5A6160] text-xs">PREVIEW: {featured.title}</p>
                  )}
                </div>
                <div className="p-7 flex flex-col gap-4">
                  <div className="flex items-center justify-between h-[17px]">
                    <span className="font-mono text-[11px] font-bold tracking-[0.08em] text-blue uppercase">
                      {CATEGORY_LABELS[featured.category] || featured.category.replace(/_/g, ' ')}
                    </span>
                    <span className="font-mono text-[11px] text-[#5A6160]">{featured.item_id}</span>
                  </div>
                  <h2 title={featured.title} className="text-[22px] font-bold tracking-[-0.02em] text-black h-[26px] leading-[26px] truncate">{featured.title}</h2>
                  <div className="flex items-center justify-between mt-4 h-[50px]">
                    <div>
                      <div className="h-[17px]">
                        {featuredDiscount && (
                          <p className="font-mono text-[11px] leading-[17px] text-[#5A6160] line-through">{formatMoney(featured.original_price_cents, featured.currency)}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 h-[33px]">
                        <span className="font-mono text-[22px] leading-[33px] font-bold tracking-[-0.03em] text-black">
                          {formatMoney(featured.price_cents, featured.currency)}
                        </span>
                        {featuredDiscount && (
                          <span className="px-1.5 py-0.5 bg-primary/10 text-primary font-mono text-[10px] font-bold rounded">-{featuredDiscount.percent}%</span>
                        )}
                      </div>
                    </div>
                    <Link
                      to={`/listings/${featured.slug}`}
                      className="group/btn inline-flex items-center gap-1.5 px-5 py-2.5 bg-black text-white font-mono text-[12px] font-medium rounded hover:bg-[#333] active:scale-[0.98] transition-all duration-150"
                    >
                      Details
                      <span className="transition-transform duration-200 group-hover/btn:translate-x-1">→</span>
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-12 border border-dashed border-[#E5E7EB] rounded-md text-center text-[#5A6160] font-mono text-sm">
                No featured project.
              </div>
            )}
          </div>
        </section>

        {/* BROWSE BY CATEGORY */}
        <section className="border-y border-[#E5E7EB]">
          <div className="hero-browse container py-5 flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-[10px] tracking-widest text-[#5A6160] mr-1">BROWSE BY</span>
            <Link
              to="/catalog"
              className="px-3.5 py-1.5 bg-black text-white font-mono text-[11px] rounded-full transition-colors duration-200"
            >
              All
            </Link>
            {categories.map(cat => (
              <Link
                key={cat}
                to={`/catalog?category=${cat}`}
                className="px-3.5 py-1.5 border border-[#E5E7EB] text-black font-mono text-[11px] rounded-full transition-colors duration-200 hover:border-[#1A1A1A]/30 hover:bg-light-grey"
              >
                {CATEGORY_LABELS[cat] || cat.replace(/_/g, ' ')}
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* HOW THE VAULT WORKS */}
      <section className="border-b border-[#E5E7EB]" ref={howRef}>
        <div className="container py-16 md:py-20 flex flex-col gap-10">
          <div className="how-heading max-w-xl">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">How It Works</h2>
            <p className="text-[15px] leading-[24px] text-[#5A6160] mt-3">
              Three steps to own a production-ready digital asset. No auctions, no bidding wars.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {STEPS.map(step => (
              <div
                key={step.n}
                className="how-card border border-[#E5E7EB] rounded-md p-6 flex flex-col gap-4 bg-white transition-all duration-300 hover:border-[#1A1A1A]/30 hover:shadow-[0_6px_16px_rgba(0,0,0,0.06)] hover:-translate-y-1"
              >
                <div className="flex items-start justify-between">
                  <span className="w-9 h-9 border border-[#E5E7EB] rounded flex items-center justify-center font-mono text-[11px] text-blue bg-light-grey">
                    0{step.n}
                  </span>
                  <span className="font-mono text-3xl font-bold leading-none">{step.n}</span>
                </div>
                <h3 className="text-lg font-bold tracking-tight">{step.title}</h3>
                <p className="text-[13px] leading-[20px] text-[#5A6160]">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      <section className="border-b border-[#E5E7EB]" ref={featuredRef}>
        <div className="container py-16 md:py-20 flex flex-col gap-8">
          <div className="featured-heading flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Featured Projects</h2>
              <p className="text-[15px] text-[#5A6160] mt-2">Hand-picked products available now.</p>
            </div>
            <Link
              to="/catalog"
              className="group inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-black hover:text-primary transition-colors whitespace-nowrap"
            >
              View all projects
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </Link>
          </div>

          {showcase.length === 0 ? (
            <div className="p-12 border border-dashed border-[#E5E7EB] rounded-md text-center font-mono text-xs text-[#5A6160]">
              No projects in the vault yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {showcase.map(l => (
                <div key={l.id} className="featured-lead min-w-0 flex flex-col">
                  <Link
                    to={`/listings/${l.slug}`}
                    className="group flex flex-col h-full w-full bg-white border border-[#E5E7EB] rounded-md overflow-hidden transition-all duration-300 hover:border-[#1A1A1A]/30 hover:shadow-[0_6px_16px_rgba(0,0,0,0.06)] hover:-translate-y-1"
                  >
                    <div className="relative w-full aspect-[16/10] bg-light-grey overflow-hidden border-b border-[#E5E7EB]">
                      {l.preview_url ? (
                        <img
                          src={imageUrl(l.preview_url)}
                          alt={l.title}
                          loading="lazy"
                          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#D9D9D9]">
                          <span className="font-mono text-[10px] tracking-widest text-[#5A6160]">NO PREVIEW</span>
                        </div>
                      )}
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <p className="font-mono text-[10px] tracking-widest text-blue uppercase">
                        {CATEGORY_LABELS[l.category] || l.category?.replace(/_/g, ' ')}
                      </p>
                      <h3 className="font-bold tracking-tight leading-snug text-xl mt-1">{l.title}</h3>
                      <p className="text-[13px] leading-[20px] text-[#5A6160] mt-1.5 line-clamp-2">{l.subtitle || l.description}</p>
                      
                      {l.tech_stack?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {l.tech_stack.slice(0, 5).map(tech => (
                            <span key={tech} className="px-2 py-0.5 bg-light-grey font-mono text-[10px] text-black rounded">
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-auto pt-4">
                        <div className="flex items-end justify-between pt-3 border-t border-[#E5E7EB]">
                          <div>
                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                              <p className="font-bold tracking-tight text-2xl">{formatMoney(l.price_cents, l.currency)}</p>
                              {getDiscount(l) && (
                                <>
                                  <p className="font-mono text-[11px] text-[#5A6160] line-through">{formatMoney(l.original_price_cents, l.currency)}</p>
                                  <span className="px-1.5 py-0.5 bg-primary/10 text-primary font-mono text-[10px] font-bold rounded">-{getDiscount(l).percent}%</span>
                                </>
                              )}
                            </div>
                            <p className="font-mono text-[9px] tracking-widest text-[#5A6160] mt-0.5">1-OF-1 EXCLUSIVE LICENSE</p>
                          </div>
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-black group-hover:text-primary transition-colors whitespace-nowrap">
                            Details <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="border-b border-[#E5E7EB]" ref={ctaRef}>
        <div className="container py-16 md:py-24 flex flex-col items-center text-center gap-5">
          <h2 className="cta-item text-3xl md:text-4xl font-bold tracking-tight">Acquire Verified Digital Assets</h2>
          <p className="cta-item text-[15px] leading-[24px] text-[#5A6160] max-w-[560px]">
            Every project in the vault includes a live demo, full source code access, and a clear path to exclusive ownership. One asset. One owner.
          </p>
          <Link
            to="/catalog"
            className="cta-item group inline-flex items-center gap-2 px-7 py-3.5 bg-primary text-white text-[13px] font-bold tracking-[0.03em] rounded hover:opacity-90 active:scale-[0.98] transition-all duration-150 mt-2"
          >
            Explore Catalog
            <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
