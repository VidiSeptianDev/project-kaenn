import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/client';
import { formatMoney, getDiscount, imageUrl } from '../utils/format';

export default function ListingDetail() {
  const { slug } = useParams();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    setLoading(true);
    setActiveImage(0);
    api.get(`/listings/${slug}`)
      .then(res => { setListing(res.data); setError(null); })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="container py-16 font-mono text-xs text-[#5A6160]">Loading…</div>;
  if (error) return <div className="container py-16 text-primary font-mono text-xs">Error: {error}</div>;
  if (!listing) return <div className="container py-16 font-mono text-xs">Not Found</div>;

  const images = listing.preview_urls?.length
    ? listing.preview_urls
    : (listing.preview_url ? [listing.preview_url] : []);
  const currentImage = images[activeImage] || images[0];
  const discount = getDiscount(listing);

  return (
    <div className="container py-8">
      {/* Breadcrumb */}
      <div className="mb-6 font-mono text-[11px] text-[#5A6160]">
        <Link to="/catalog" className="hover:text-black transition-colors">Catalog</Link> / <span className="capitalize">{listing.category.replace(/_/g, ' ')}</span> / {listing.title}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Gallery / Preview */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="group aspect-[1904/961] bg-light-grey rounded-md border border-[#E5E7EB] relative overflow-hidden">
            {currentImage ? (
              <img
                src={imageUrl(currentImage)}
                alt={listing.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                <h2 className="text-2xl font-bold tracking-tight">{listing.title}</h2>
                <p className="text-sm text-[#5A6160] mt-2">{listing.subtitle || listing.description}</p>
              </div>
            )}
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="px-2.5 py-1 bg-black text-white font-mono text-[10px] rounded uppercase">
                {listing.status === 'sold' ? 'SOLD / DELISTED' : '1-OF-1 EXCLUSIVE'}
              </span>
              <span className="px-2.5 py-1 bg-white text-black border border-[#E5E7EB] font-mono text-[10px] rounded">
                {listing.item_id || 'PK-01'}
              </span>
              {discount && (
                <span className="px-2.5 py-1 bg-primary text-white font-mono text-[10px] font-bold rounded">
                  -{discount.percent}%
                </span>
              )}
            </div>
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {images.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`aspect-[1904/961] rounded overflow-hidden border-2 transition-all duration-200 active:scale-[0.98] ${
                    idx === activeImage ? 'border-[#1A1A1A]/60' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={imageUrl(url)} alt={`${listing.title} preview ${idx + 1}`} loading="lazy" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
          {listing.demo_url && (
            <a
              href={listing.demo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="group self-start inline-flex items-center gap-2 px-5 py-2.5 bg-blue text-white font-mono text-[12px] font-medium rounded hover:opacity-90 active:scale-[0.98] transition-all duration-150"
            >
              Inspect Live Demo
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </a>
          )}

          {/* Tech Stack */}
          {listing.tech_stack && listing.tech_stack.length > 0 && (
            <div className="p-6 border border-[#E5E7EB] rounded-md bg-white flex flex-col gap-3 mt-4">
              <h3 className="font-mono text-[11px] font-bold tracking-widest text-[#5A6160]">INCLUDED TECH STACK & ASSETS</h3>
              <div className="flex flex-wrap gap-2">
                {listing.tech_stack.map(tech => (
                  <span key={tech} className="px-3 py-1 bg-light-grey font-mono text-xs rounded">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Legal Summary */}
          <div className="mt-8 p-6 bg-white border border-[#E5E7EB] rounded-md">
            <h3 className="font-mono text-[11px] font-bold tracking-widest text-[#5A6160] mb-6">LICENSE & POLICIES</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex flex-col gap-2">
                <span className="font-bold text-black text-sm">Exclusive 1-of-1</span>
                <p className="text-[13px] text-[#5A6160] leading-5">Sold to one buyer, then permanently delisted from our vault.</p>
              </div>
              <div className="flex flex-col gap-2">
                <span className="font-bold text-black text-sm">Full IP Transfer</span>
                <p className="text-[13px] text-[#5A6160] leading-5">You receive full source code, assets, and complete ownership.</p>
              </div>
              <div className="flex flex-col gap-2">
                <span className="font-bold text-black text-sm">Non-Refundable</span>
                <p className="text-[13px] text-[#5A6160] leading-5">Digital product purchases are final upon successful delivery.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 mt-6">
              <Link to="/license-policy" className="text-[12px] font-bold text-primary hover:text-black transition-colors">
                License Policy →
              </Link>
              <Link to="/terms" className="text-[12px] font-bold text-primary hover:text-black transition-colors">
                Terms of Service →
              </Link>
              <Link to="/refund-policy" className="text-[12px] font-bold text-primary hover:text-black transition-colors">
                Refund Policy →
              </Link>
            </div>
          </div>
        </div>

        {/* Sticky Purchase Panel */}
        <div className="lg:col-span-4">
          <div className="flex flex-col gap-6 lg:sticky lg:top-8">
            {/* Purchase Card */}
            <div className="bg-white border border-[#E5E7EB] rounded-md p-6 flex flex-col gap-6 shadow-[0_6px_16px_rgba(0,0,0,0.04)]">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 bg-black text-white font-mono text-[10px] font-bold rounded">1-OF-1</span>
                <span className="px-2.5 py-1 bg-white text-black border border-[#E5E7EB] font-mono text-[10px] font-medium rounded">Full Source</span>
              </div>

              <div>
                <p className="font-mono text-[10px] tracking-widest text-[#5A6160] uppercase">{listing.category.replace(/_/g, ' ')}</p>
                <h1 className="text-2xl font-bold mt-1 tracking-tight">{listing.title}</h1>
                <p className="text-sm text-[#5A6160] mt-2 leading-[22px]">{listing.description}</p>
              </div>

              <div className="border-t border-[#E5E7EB] pt-4">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-sm text-[#5A6160]">License Price</span>
                  <div className="text-right">
                    {discount && (
                      <p className="font-mono text-xs text-[#5A6160] line-through">{formatMoney(listing.original_price_cents, listing.currency)}</p>
                    )}
                    <div className="flex items-center justify-end gap-2">
                      <span className="text-xl font-bold">{formatMoney(listing.price_cents, listing.currency)}</span>
                      {discount && (
                        <span className="px-1.5 py-0.5 bg-primary/10 text-primary font-mono text-[10px] font-bold rounded">-{discount.percent}%</span>
                      )}
                    </div>
                  </div>
                </div>
                {discount && (
                  <p className="text-[11px] text-primary font-medium mt-1.5">Hemat {formatMoney(discount.savings, listing.currency)} ({discount.percent}%)</p>
                )}
                <p className="text-[11px] text-[#5A6160] mt-1">Single buyer only · No recurring subscription</p>
              </div>

              <div className="flex flex-col gap-3">
                {listing.status === 'sold' ? (
                  <div className="w-full py-3 bg-grey text-white text-center font-mono text-[12px] font-medium rounded cursor-not-allowed">
                    Listing Sold / Delisted
                  </div>
                ) : (
                  <>
                    <a
                      href={`https://wa.me/6287790130031?text=${encodeURIComponent(`Halo Project Kaenn, saya ingin membeli lisensi eksklusif untuk proyek: ${listing.title} (${listing.item_id || 'ID: ' + listing.id})`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 bg-black text-white text-center font-mono text-[12px] font-medium rounded hover:bg-[#333] active:scale-[0.98] transition-all duration-150"
                    >
                      Claim Exclusive License via WhatsApp
                    </a>
                    <p className="text-[10px] text-[#5A6160] text-center px-4 leading-4">
                      By proceeding, you agree to our <Link to="/terms" className="text-black font-bold hover:underline">Terms of Service</Link> & <Link to="/license-policy" className="text-black font-bold hover:underline">1-of-1 License Policy</Link>.
                    </p>
                  </>
                )}
                <Link
                  to="/catalog"
                  className="w-full py-3 bg-white text-black border border-[#E5E7EB] text-center font-mono text-[12px] font-medium rounded hover:border-[#1A1A1A]/30 hover:bg-light-grey active:scale-[0.98] transition-all duration-150"
                >
                  Browse Other Projects
                </Link>
              </div>
            </div>

            {/* Delivery Card */}
            <div className="bg-[#F8F9FA] border border-[#E5E7EB] rounded-md p-6 flex flex-col gap-4">
              <h3 className="font-mono text-[11px] font-bold tracking-widest text-black">DELIVERY PROCESS</h3>
              <div className="flex flex-col gap-3">
                <div className="flex gap-3">
                  <span className="font-mono text-[11px] text-[#5A6160]">01</span>
                  <p className="text-[12px] text-[#1A1A1A]">Confirm availability via WhatsApp</p>
                </div>
                <div className="flex gap-3">
                  <span className="font-mono text-[11px] text-[#5A6160]">02</span>
                  <p className="text-[12px] text-[#1A1A1A]">Complete 1-of-1 payment</p>
                </div>
                <div className="flex gap-3">
                  <span className="font-mono text-[11px] text-[#5A6160]">03</span>
                  <p className="text-[12px] text-[#1A1A1A]">Receive full source code & IP transfer</p>
                </div>
              </div>
              <div className="border-t border-[#E5E7EB] pt-4 mt-2">
                <p className="text-[11px] text-[#5A6160]">Questions before claiming?</p>
                <a href="https://wa.me/6287790130031" target="_blank" rel="noopener noreferrer" className="text-[12px] font-bold text-black hover:text-primary transition-colors">
                  WhatsApp: +62 877-9013-0031 →
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
