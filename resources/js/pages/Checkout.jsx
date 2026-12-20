import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../api/client';
import { formatMoney, getDiscount, imageUrl } from '../utils/format';

export default function Checkout() {
  const [searchParams] = useSearchParams();
  const slug = searchParams.get('listing');

  const [listing, setListing] = useState(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('qris');
  const [agree, setAgree] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (slug) {
      api.get(`/listings/${slug}`)
        .then(res => setListing(res.data))
        .catch(() => {});
    }
  }, [slug]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!slug) {
      setError('No listing selected for checkout.');
      return;
    }

    setSubmitting(true);
    setError(null);

    api.post('/checkout', {
      listing_slug: slug,
      full_name: fullName,
      email,
      notes,
      payment_method: paymentMethod,
    })
      .then(res => {
        const waLink = res.data.wa_link;
        window.open(waLink, '_blank');
      })
      .catch(err => {
        setError(err.response?.data?.message || 'Failed to process checkout.');
      })
      .finally(() => setSubmitting(false));
  };

  const discount = getDiscount(listing);

  return (
    <div className="container py-12">
      <div className="mb-8">
        <Link to="/catalog" className="font-mono text-[11px] text-blue font-bold hover:underline">&larr; Back to Catalog</Link>
        <p className="font-mono text-[10px] tracking-widest text-[#5A6160] mt-2">STEP 02 OF 02 / EXCLUSIVE LICENSE TRANSFER</p>
        <h1 className="text-3xl font-bold tracking-tight mt-1">Claim Your 1-of-1 License</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <h2 className="text-lg font-bold">01. Buyer & Delivery Information</h2>

            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[10px] tracking-widest text-[#5A6160]">FULL NAME</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="e.g. Kaenn Studio"
                className="px-4 py-3 border border-[#E5E7EB] rounded focus:border-[#1A1A1A]/40 outline-none transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[10px] tracking-widest text-[#5A6160]">DELIVERY EMAIL</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="px-4 py-3 border border-[#E5E7EB] rounded focus:border-[#1A1A1A]/40 outline-none transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[10px] tracking-widest text-[#5A6160]">NOTES (OPTIONAL)</label>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Additional details, branding requests, or payment instructions."
                className="px-4 py-3 border border-[#E5E7EB] rounded focus:border-[#1A1A1A]/40 outline-none transition-colors resize-none"
              />
            </div>

            <h2 className="text-lg font-bold mt-4">02. Payment Method</h2>
            <div
              onClick={() => setPaymentMethod('qris')}
              className={`p-4 border rounded flex items-center justify-between cursor-pointer transition-colors duration-200 ${
                paymentMethod === 'qris' ? 'border-[#1A1A1A]/30 bg-light-grey' : 'border-[#E5E7EB] hover:border-[#1A1A1A]/30'
              }`}
            >
              <span className="font-medium text-sm">QRIS / Instant Bank Transfer</span>
              <div className="w-4 h-4 rounded-full border border-[#1A1A1A]/40 flex items-center justify-center">
                {paymentMethod === 'qris' && <div className="w-2 h-2 bg-black rounded-full" />}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="agree"
                checked={agree}
                onChange={e => setAgree(e.target.checked)}
                className="w-4 h-4 accent-black"
              />
              <label htmlFor="agree" className="text-xs text-[#5A6160]">
                I understand that this is a single-buyer, exclusive 1-of-1 license with permanent delisting.
              </label>
            </div>

            {error && <p className="text-sm text-primary">{error}</p>}

            <button
              type="submit"
              disabled={!agree || submitting}
              className="group mt-4 w-full py-4 bg-black text-white font-mono text-[12px] font-medium tracking-wide rounded hover:bg-[#333] active:scale-[0.98] transition-all duration-150 disabled:opacity-50 disabled:active:scale-100"
            >
              {submitting ? 'Processing…' : (
                <span className="inline-flex items-center gap-2">
                  Complete Exclusive Purchase via WhatsApp
                  <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                </span>
              )}
            </button>
          </form>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-light-grey border border-[#E5E7EB] rounded-md p-6 flex flex-col gap-6 sticky top-20">
            <p className="font-mono text-[10px] tracking-widest text-[#5A6160]">ORDER SUMMARY / 1-OF-1 VAULT</p>

            <div className="bg-white border border-[#E5E7EB] rounded p-4 flex items-center gap-4">
              <div className="w-14 h-14 bg-light-grey rounded overflow-hidden shrink-0 border border-[#E5E7EB] flex items-center justify-center">
                {listing?.preview_url ? (
                  <img src={imageUrl(listing.preview_url)} alt={listing.title} loading="lazy" className="w-full h-full object-cover" />
                ) : (
                  <span className="font-mono text-[8px] text-[#5A6160]">PREVIEW</span>
                )}
              </div>
              <div>
                <h3 className="font-bold text-sm">{listing ? listing.title : 'Exclusive License'}</h3>
                <p className="text-xs text-[#5A6160] mt-0.5">Exclusive 1-of-1 License</p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#5A6160]">Subtotal</span>
                <span>
                  {listing
                    ? formatMoney(discount ? listing.original_price_cents : listing.price_cents, listing.currency)
                    : 'Rp 450.000'}
                </span>
              </div>
              {discount && (
                <div className="flex items-center justify-between text-xs text-primary">
                  <span>Diskon ({discount.percent}%)</span>
                  <span>- {formatMoney(discount.savings, listing?.currency)}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#5A6160]">Commercial Rights</span>
                <span>Included</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#5A6160]">Delisting Fee</span>
                <span>Included</span>
              </div>
            </div>

            <div className="border-t border-[#E5E7EB] pt-4 flex items-center justify-between">
              <span className="font-bold text-sm">Total Amount</span>
              <span className="text-lg font-bold">{listing ? formatMoney(listing.price_cents, listing.currency) : 'Rp 450.000'}</span>
            </div>

            <p className="font-mono text-[10px] text-[#5A6160] leading-[16px]">
              Single buyer only · No recurring subscription · Full commercial rights & permanent vault removal included.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
