import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Lock, ExternalLink } from 'lucide-react';
import { formatMoney, getDiscount, CURRENCIES, currencySymbol, imageUrl } from '../utils/format';
import ConfirmModal from '../components/ui/ConfirmModal';

const CATEGORY_OPTIONS = [
  { value: 'landing_page', label: 'Landing Page' },
  { value: 'dashboard', label: 'Dashboard' },
  { value: 'saas', label: 'SaaS' },
  { value: 'e_commerce', label: 'E-Commerce' },
  { value: 'f_and_b', label: 'F&B' },
  { value: 'portfolio', label: 'Portfolio' },
  { value: 'business_website', label: 'Business Website' },
];

const inputClass =
  'w-full px-3.5 py-2.5 bg-white border border-[#E5E7EB] rounded-lg text-sm outline-none transition-all duration-200 focus:border-[#1A1A1A]/30 focus:ring-2 focus:ring-[#1A1A1A]/5 placeholder:text-[#9CA3AF]';
const labelClass = 'font-mono text-[10px] font-medium tracking-wider text-[#5A6160] uppercase';

const formatInputPrice = (digits) =>
  digits === '' || digits === null || digits === undefined ? '' : Number(digits).toLocaleString('id-ID');

const onlyDigits = (value) => value.replace(/\D/g, '').replace(/^0+(?=\d)/, '');

function blankForm() {
  return {
    title: '',
    slug: '',
    subtitle: '',
    category: 'landing_page',
    item_id: '',
    description: '',
    price: '299000',
    originalPrice: '',
    currency: 'IDR',
    tech_stack: 'Laravel, React, Tailwind',
    preview_urls: [''],
    demo_url: '',
    github_url: '',
    status: 'available',
    featured: false,
    published: true,
  };
}

export default function Admin() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [thumbFiles, setThumbFiles] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState(null);

  const [form, setForm] = useState(blankForm);

  const navigate = useNavigate();
  const token = localStorage.getItem('kaenn_admin_token');

  const authHeaders = {
    headers: { Authorization: `Bearer ${token}` },
  };

  const [search, setSearch] = useState('');

  const fetchListings = () => {
    setLoading(true);
    axios.get('/api/admin/listings', authHeaders)
      .then(res => { setListings(res.data); })
      .catch(() => {
        localStorage.removeItem('kaenn_admin_token');
        navigate('/admin/login');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!token) {
      navigate('/admin/login');
      return;
    }
    fetchListings();
  }, [token]);

  const filteredListings = listings.filter(l => {
    const s = search.toLowerCase();
    return (
      l.title?.toLowerCase().includes(s) ||
      l.item_id?.toLowerCase().includes(s) ||
      l.slug?.toLowerCase().includes(s)
    );
  });

  const handleLogout = () => {
    axios.post('/api/admin/logout', {}, authHeaders).finally(() => {
      localStorage.removeItem('kaenn_admin_token');
      navigate('/admin/login');
    });
  };

  const openCreateModal = () => {
    setEditingId(null);
    setError(null);
    setForm({ ...blankForm(), item_id: '' });
    setShowModal(true);
  };

  const openEditModal = (l) => {
    setEditingId(l.id);
    setError(null);
    setForm({
      title: l.title || '',
      slug: l.slug || '',
      subtitle: l.subtitle || '',
      category: l.category || 'landing_page',
      item_id: l.item_id || '',
      description: l.description || '',
      price: String(Math.round((Number(l.price_cents) || 0) / 100)),
      originalPrice: l.original_price_cents ? String(Math.round(Number(l.original_price_cents) / 100)) : '',
      currency: l.currency || 'IDR',
      tech_stack: Array.isArray(l.tech_stack) ? l.tech_stack.join(', ') : (l.tech_stack || ''),
      preview_urls: l.preview_urls?.length ? l.preview_urls : (l.preview_url ? [l.preview_url] : ['']),
      demo_url: l.demo_url || '',
      github_url: l.github_url || '',
      status: l.status || 'available',
      featured: !!l.featured,
      published: l.published !== false,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;
    setShowModal(false);
    setError(null);
  };

  const existingUrls = [...new Set(form.preview_urls.map(u => (u || '').trim()).filter(Boolean))];

  const removeExistingUrl = (url) => {
    setForm(prev => {
      const next = prev.preview_urls.filter(u => u.trim() !== url);
      return { ...prev, preview_urls: next.length ? next : [''] };
    });
  };

  const normalPrice = Number(form.originalPrice);
  const sellingPrice = Number(form.price);
  const hasNormal = form.originalPrice !== '' && !Number.isNaN(normalPrice) && normalPrice > 0;
  const priceWarning = hasNormal && !Number.isNaN(sellingPrice) && normalPrice <= sellingPrice;
  const previewDiscount = hasNormal && normalPrice > sellingPrice && sellingPrice >= 0
    ? {
        percent: Math.round(((normalPrice - sellingPrice) / normalPrice) * 100),
        savingsCents: Math.round((normalPrice - sellingPrice) * 100),
      }
    : null;

  const handleSave = (e) => {
    e.preventDefault();
    const urls = form.preview_urls.map(u => u.trim()).filter(Boolean);
    const { price, originalPrice, ...rest } = form;
    const originalCents = hasNormal && normalPrice > sellingPrice ? Math.round(normalPrice * 100) : null;

    const payload = {
      ...rest,
      preview_urls: urls,
      preview_url: urls[0] || '',
      price_cents: Math.round((Number(sellingPrice) || 0) * 100),
      original_price_cents: originalCents,
    };

    let req;
    if (thumbFiles.length) {
      const fd = new FormData();
      Object.entries(payload).forEach(([k, v]) => {
        if (v === null || v === undefined) {
          // Empty string clears nullable fields (e.g. removing a discount on multipart updates).
          if (k === 'original_price_cents') fd.append(k, '');
          return;
        }
        if (k === 'preview_urls') {
          v.forEach(u => fd.append('preview_urls[]', u));
          return;
        }
        fd.append(k, typeof v === 'boolean' ? (v ? 1 : 0) : v);
      });
      thumbFiles.forEach(f => fd.append('thumbnails[]', f));
      if (editingId) {
        fd.append('_method', 'PUT');
        req = axios.post(`/api/admin/listings/${editingId}`, fd, authHeaders);
      } else {
        req = axios.post('/api/admin/listings', fd, authHeaders);
      }
    } else {
      req = editingId
        ? axios.put(`/api/admin/listings/${editingId}`, payload, authHeaders)
        : axios.post('/api/admin/listings', payload, authHeaders);
    }

    setSaving(true);
    setError(null);
    req
      .then(() => {
        setThumbFiles([]);
        setShowModal(false);
        fetchListings();
      })
      .catch(err => {
        const fields = err.response?.data?.errors;
        const firstFieldError = fields ? Object.values(fields).flat()[0] : null;
        setError(firstFieldError || err.response?.data?.message || 'Failed to save listing.');
      })
      .finally(() => setSaving(false));
  };

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = (listing) => {
    setDeleteTarget(listing);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setDeleting(true);
    axios.delete(`/api/admin/listings/${deleteTarget.id}`, authHeaders)
      .then(() => {
        setShowDeleteModal(false);
        fetchListings();
      })
      .catch(err => alert(err.response?.data?.message || 'Delete failed'))
      .finally(() => {
        setDeleting(false);
        setDeleteTarget(null);
      });
  };

  const toggleFeatured = (l) => {
    axios.put(`/api/admin/listings/${l.id}`, { ...l, featured: !l.featured }, authHeaders)
      .then(() => fetchListings());
  };

  const toggleStatus = (l) => {
    const nextStatus = l.status === 'available' ? 'sold' : 'available';
    axios.put(`/api/admin/listings/${l.id}`, { ...l, status: nextStatus }, authHeaders)
      .then(() => fetchListings());
  };

  const revenueByCurrency = listings
    .filter(l => l.status === 'sold')
    .reduce((acc, l) => {
      const code = l.currency || 'IDR';
      acc[code] = (acc[code] || 0) + l.price_cents;
      return acc;
    }, {});
  const revenueEntries = Object.entries(revenueByCurrency);

  const availableCount = listings.filter(l => l.status === 'available').length;
  const soldCount = listings.filter(l => l.status === 'sold').length;
  const discountedCount = listings.filter(l => getDiscount(l)).length;

  return (
    <>
      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete project?"
        message={`${deleteTarget?.title} (${deleteTarget?.sku}) will be permanently removed from Project Kaenn. This action cannot be undone.`}
        onConfirm={confirmDelete}
        onCancel={() => {
          setShowDeleteModal(false);
          setDeleteTarget(null);
        }}
        loading={deleting}
      />
      <div className="flex flex-col md:flex-row min-h-[calc(100dvh-56px)] bg-[#FAFAFA] text-black">
      {/* Sidebar */}
      <aside className="w-full md:w-[264px] md:shrink-0 bg-white border-b md:border-b-0 md:border-r border-[#E5E7EB] p-6 md:sticky md:top-14 md:h-[calc(100dvh-56px)] flex flex-col justify-between gap-8">
        <div className="flex flex-col gap-7">
          <div>
            <img src="/kaenn-logo-dark.png" alt="Project Kaenn" className="h-12 w-auto object-contain" />
            <p className="font-mono text-[10px] tracking-widest text-[#5A6160] mt-1">OPS ADMIN PANEL</p>
          </div>
          <nav className="flex flex-col gap-1 font-mono text-[11px]">
            <Link to="/admin" className="px-3 py-2.5 rounded-lg bg-light-grey text-black font-bold transition-colors duration-200">
              01. INVENTORY
            </Link>
            <Link to="/catalog" className="px-3 py-2.5 rounded-lg text-[#5A6160] hover:bg-light-grey hover:text-black transition-colors duration-200">
              02. PUBLIC CATALOG
            </Link>
            <Link to="/" className="px-3 py-2.5 rounded-lg text-[#5A6160] hover:bg-light-grey hover:text-black transition-colors duration-200">
              03. VAULT HOME
            </Link>
          </nav>
        </div>
        <div className="border-t border-[#E5E7EB] pt-4 flex flex-col gap-3">
          <div>
            <p className="font-mono text-[11px] font-bold text-black">KAENN ADMIN</p>
            <p className="font-mono text-[10px] text-[#5A6160] mt-0.5">VAULT SYNCED · 2026</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full py-2.5 bg-light-grey text-black font-mono text-[11px] rounded-lg hover:bg-[#E9EBEC] active:scale-[0.98] transition-all duration-150 text-left px-3"
          >
            ← Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-5 sm:p-6 md:p-10 flex flex-col gap-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] tracking-widest text-[#5A6160]">ADMIN DASHBOARD / SECURE ACCESS</p>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight mt-1.5">Inventory</h1>
            <p className="text-sm text-[#5A6160] mt-1">Manage listings, discounts, and private assets.</p>
          </div>
          <button
            onClick={openCreateModal}
            className="self-start sm:self-auto px-5 py-2.5 bg-primary text-white font-mono text-[12px] font-bold rounded-lg hover:opacity-90 active:scale-[0.98] transition-all duration-150 shadow-[0_4px_12px_rgba(216,44,44,0.18)]"
          >
            + Add New Project
          </button>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="p-5 rounded-xl border border-[#E5E7EB] bg-white transition-shadow duration-300 hover:shadow-[0_6px_16px_rgba(0,0,0,0.05)]">
            <p className="font-mono text-[10px] tracking-wider text-[#5A6160]">TOTAL PROJECTS</p>
            <p className="text-2xl font-bold mt-1.5 tracking-tight">{listings.length}</p>
            <p className="font-mono text-[10px] text-[#5A6160] mt-1">DATABASE RECORDS</p>
          </div>
          <div className="p-5 rounded-xl border border-[#E5E7EB] bg-white transition-shadow duration-300 hover:shadow-[0_6px_16px_rgba(0,0,0,0.05)]">
            <p className="font-mono text-[10px] tracking-wider text-[#5A6160]">AVAILABLE 1-OF-1</p>
            <p className="text-2xl font-bold mt-1.5 tracking-tight">{availableCount}</p>
            <p className="font-mono text-[10px] text-[#1B7F4B] mt-1">READY TO CLAIM</p>
          </div>
          <div className="p-5 rounded-xl border border-[#E5E7EB] bg-white transition-shadow duration-300 hover:shadow-[0_6px_16px_rgba(0,0,0,0.05)]">
            <p className="font-mono text-[10px] tracking-wider text-[#5A6160]">SOLD / DELISTED</p>
            <p className="text-2xl font-bold mt-1.5 tracking-tight">{soldCount}</p>
            <p className="font-mono text-[10px] text-[#5A6160] mt-1">PERMANENTLY LOCKED</p>
          </div>
          <div className="p-5 rounded-xl border border-[#E5E7EB] bg-white transition-shadow duration-300 hover:shadow-[0_6px_16px_rgba(0,0,0,0.05)]">
            <p className="font-mono text-[10px] tracking-wider text-[#5A6160]">REVENUE YIELD</p>
            <p className="text-2xl font-bold mt-1.5 tracking-tight">
              {revenueEntries.length ? formatMoney(revenueEntries[0][1], revenueEntries[0][0]) : formatMoney(0, 'IDR')}
            </p>
            <p className="font-mono text-[10px] text-primary mt-1">
              {revenueEntries.length > 1 ? `+${revenueEntries.length - 1} OTHER CURRENCY · ` : ''}{discountedCount} ACTIVE DISCOUNT{discountedCount === 1 ? '' : 'S'}
            </p>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="px-5 sm:px-6 py-4 border-b border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="font-mono text-[11px] font-bold tracking-wider">MANAGED INVENTORY & PRIVATE REPOS</span>
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search title or SKU (e.g. PK-01)..."
                className="px-3 py-1.5 bg-[#FAFAFA] border border-[#E5E7EB] rounded-lg text-xs font-mono outline-none focus:border-[#1A1A1A]/30 w-64"
              />
              <span className="font-mono text-[10px] text-[#5A6160] hidden md:inline">GITHUB URL VISIBLE ONLY HERE</span>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm font-mono text-[#5A6160]">Loading vault records…</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#FAFAFA] font-mono text-[10px] tracking-wider text-[#5A6160]">
                    <th className="px-5 py-3 font-medium">SKU</th>
                    <th className="px-5 py-3 font-medium">TITLE</th>
                    <th className="px-5 py-3 font-medium">PRICE</th>
                    <th className="px-5 py-3 font-medium">STATUS</th>
                    <th className="px-5 py-3 font-medium">FEATURED</th>
                    <th className="px-5 py-3 font-medium">PRIVATE GITHUB / DEMO</th>
                    <th className="px-5 py-3 font-medium text-right">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F1F2]">
                  {filteredListings.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-5 py-12 text-center text-sm font-mono text-[#5A6160]">
                        No projects found.
                      </td>
                    </tr>
                  )}
                  {filteredListings.map(l => {
                    const discount = getDiscount(l);
                    return (
                      <tr key={l.id} className="hover:bg-[#FAFAFA] transition-colors duration-200">
                        <td className="px-5 py-4 font-mono text-[11px] text-[#5A6160] whitespace-nowrap">{l.item_id || 'PK'}</td>
                        <td className="px-5 py-4">
                          <span className="font-semibold">{l.title}</span>
                          <span className="block text-[11px] font-normal text-[#5A6160] mt-0.5">{l.subtitle}</span>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span className="font-semibold">{formatMoney(l.price_cents, l.currency)}</span>
                          {discount && (
                            <span className="flex items-center gap-1.5 mt-0.5">
                              <span className="font-mono text-[10px] text-[#5A6160] line-through">{formatMoney(l.original_price_cents, l.currency)}</span>
                              <span className="px-1.5 py-0.5 bg-primary/10 text-primary font-mono text-[9px] font-bold rounded">-{discount.percent}%</span>
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <button
                            onClick={() => toggleStatus(l)}
                            className={`px-2.5 py-1 font-mono text-[10px] font-semibold rounded-full border transition-all duration-200 active:scale-95 ${
                              l.status === 'sold'
                                ? 'bg-light-grey text-[#5A6160] border-[#E5E7EB] hover:border-[#1A1A1A]/20'
                                : 'bg-[#ECFDF3] text-[#1B7F4B] border-[#CDEBD9] hover:bg-[#DCF7E7]'
                            }`}
                            title="Click to toggle Available / Sold"
                          >
                            {l.status === 'sold' ? 'SOLD / DELISTED' : 'AVAILABLE'}
                          </button>
                        </td>
                        <td className="px-5 py-4">
                          <button
                            onClick={() => toggleFeatured(l)}
                            className={`px-2.5 py-1 font-mono text-[10px] rounded-full border transition-all duration-200 active:scale-95 ${
                              l.featured
                                ? 'bg-primary/10 text-primary border-primary/20 hover:bg-primary/15'
                                : 'bg-white text-[#5A6160] border-[#E5E7EB] hover:border-[#1A1A1A]/20 hover:text-black'
                            }`}
                          >
                            {l.featured ? 'FEATURED' : 'Normal'}
                          </button>
                        </td>
                        <td className="px-5 py-4 font-mono text-[11px]">
                          <div className="flex flex-col gap-1.5">
                            {l.github_url ? (
                              <a href={l.github_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-neutral-700 hover:text-neutral-900 hover:underline truncate max-w-[180px]">
                                <Lock className="w-3.5 h-3.5 shrink-0 text-neutral-500" />
                                <span className="truncate">{l.github_url.replace(/https?:\/\//, '')}</span>
                              </a>
                            ) : (
                              <span className="text-[#5A6160] flex items-center gap-1.5">
                                <Lock className="w-3.5 h-3.5 shrink-0 text-neutral-300" />
                                No GitHub set
                              </span>
                            )}
                            {l.demo_url ? (
                              <a href={l.demo_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-700 hover:underline truncate max-w-[180px]">
                                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">{l.demo_url.replace(/https?:\/\//, '')}</span>
                              </a>
                            ) : null}
                          </div>
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <button
                            onClick={() => openEditModal(l)}
                            className="px-3 py-1.5 bg-white border border-[#E5E7EB] font-mono text-[11px] font-medium rounded-lg mr-2 hover:border-[#1A1A1A]/25 hover:bg-light-grey active:scale-[0.98] transition-all duration-150"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(l)}
                            className="px-3 py-1.5 bg-white border border-primary/25 text-primary font-mono text-[11px] font-medium rounded-lg hover:bg-primary hover:border-primary hover:text-white active:scale-[0.98] transition-all duration-150"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Modal Add / Edit */}
      {showModal && (
        <div className="animate-overlay fixed inset-0 z-[200] bg-black/30 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto" role="dialog" aria-modal="true">
          <div className="animate-modal bg-white border border-[#E5E7EB] rounded-2xl w-full max-w-2xl my-auto p-6 md:p-8 flex flex-col gap-6 shadow-[0_24px_64px_rgba(0,0,0,0.14)]">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] tracking-widest text-[#5A6160]">{editingId ? 'EDIT RECORD' : 'NEW RECORD'}</p>
                <h2 className="text-xl font-bold tracking-tight mt-1">
                  {editingId ? 'Edit project' : 'Add new project'}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="w-9 h-9 rounded-lg bg-light-grey text-[#5A6160] hover:text-black hover:bg-[#E9EBEC] active:scale-[0.98] transition-all duration-150 flex items-center justify-center text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="flex flex-col gap-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className={labelClass}>Project Title</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelClass}>Slug (URL)</label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={e => setForm({ ...form, slug: e.target.value })}
                    placeholder="auto-generated if empty"
                    className={`${inputClass} font-mono text-xs`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className={labelClass}>Item ID / SKU</label>
                  <input
                    type="text"
                    value={form.item_id}
                    onChange={e => setForm({ ...form, item_id: e.target.value })}
                    placeholder="PK-042"
                    className={`${inputClass} font-mono text-xs`}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelClass}>Category</label>
                  <select
                    value={form.category}
                    onChange={e => setForm({ ...form, category: e.target.value })}
                    className={inputClass}
                  >
                    {CATEGORY_OPTIONS.map(c => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelClass}>Status</label>
                  <select
                    value={form.status}
                    onChange={e => setForm({ ...form, status: e.target.value })}
                    className={inputClass}
                  >
                    <option value="available">Available (1-of-1)</option>
                    <option value="sold">Sold / Delisted</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className={labelClass}>Subtitle</label>
                <input
                  type="text"
                  value={form.subtitle}
                  onChange={e => setForm({ ...form, subtitle: e.target.value })}
                  placeholder="Editorial Real Estate Website"
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className={labelClass}>Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  className={`${inputClass} resize-none`}
                />
              </div>

              {/* Pricing & Discount */}
              <div className="rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] p-4 md:p-5 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-[10px] font-bold tracking-wider text-black">PRICING & DISCOUNT</p>
                  {previewDiscount && (
                    <span className="px-2 py-0.5 bg-primary/10 text-primary font-mono text-[10px] font-bold rounded-full">
                      -{previewDiscount.percent}%
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className={labelClass}>Currency</label>
                    <select
                      value={form.currency}
                      onChange={e => setForm({ ...form, currency: e.target.value })}
                      className={inputClass}
                    >
                      {CURRENCIES.map(c => (
                        <option key={c.code} value={c.code}>{c.label}</option>
                      ))}
                    </select>
                    <span className="text-[10px] text-[#5A6160]">Mata uang yang tampil di katalog.</span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className={labelClass}>Normal Price</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-[#5A6160] pointer-events-none">
                        {currencySymbol(form.currency)}
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        value={formatInputPrice(form.originalPrice)}
                        onChange={e => setForm({ ...form, originalPrice: onlyDigits(e.target.value) })}
                        placeholder="0"
                        className={`${inputClass} pl-12 font-mono text-xs`}
                      />
                    </div>
                    <span className="text-[10px] text-[#5A6160]">Kosongkan jika tanpa diskon.</span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className={labelClass}>Selling Price</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-[#5A6160] pointer-events-none">
                        {currencySymbol(form.currency)}
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        required
                        value={formatInputPrice(form.price)}
                        onChange={e => setForm({ ...form, price: onlyDigits(e.target.value) })}
                        placeholder="0"
                        className={`${inputClass} pl-12 font-mono text-xs`}
                      />
                    </div>
                    <span className="text-[10px] text-[#5A6160]">Harga yang dibayar pembeli.</span>
                  </div>
                </div>
                {priceWarning && (
                  <p className="text-[11px] text-primary">Harga normal harus lebih besar dari harga jual agar diskon aktif.</p>
                )}
                {previewDiscount && (
                  <p className="text-[11px] text-[#1B7F4B] bg-[#ECFDF3] border border-[#CDEBD9] rounded-lg px-3.5 py-2.5">
                    Diskon aktif: <strong>{previewDiscount.percent}%</strong> · Hemat {formatMoney(previewDiscount.savingsCents, form.currency)} · Harga jual {formatMoney(Math.round(sellingPrice * 100), form.currency)}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className={labelClass}>Tech Stack (comma separated)</label>
                <input
                  type="text"
                  value={form.tech_stack}
                  onChange={e => setForm({ ...form, tech_stack: e.target.value })}
                  placeholder="Next.js, Tailwind, Vite"
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className={labelClass}>Live Demo URL</label>
                  <input
                    type="url"
                    value={form.demo_url}
                    onChange={e => setForm({ ...form, demo_url: e.target.value })}
                    placeholder="https://example.com/demo"
                    className={`${inputClass} font-mono text-xs`}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelClass}>Private GitHub Repo URL (admin only)</label>
                  <input
                    type="url"
                    value={form.github_url}
                    onChange={e => setForm({ ...form, github_url: e.target.value })}
                    placeholder="https://github.com/kaenn/private-repo"
                    className={`${inputClass} font-mono text-xs`}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <label className={labelClass}>Preview Images (JPG, PNG, WebP · max 5 MB each)</label>
                <span className="text-[10px] text-[#5A6160]">Otomatis dikonversi ke WebP (maks. lebar 1280px, kualitas 80). Hapus gambar lama untuk mengganti.</span>
                {existingUrls.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                    {existingUrls.map(url => (
                      <div key={url} className="relative aspect-video rounded-lg overflow-hidden border border-[#E5E7EB] bg-light-grey">
                        <img src={imageUrl(url)} alt="Gallery preview" loading="lazy" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeExistingUrl(url)}
                          aria-label="Hapus gambar"
                          title="Hapus gambar"
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-md bg-white/90 border border-[#E5E7EB] text-[#5A6160] text-xs leading-none hover:text-primary hover:border-primary/30 active:scale-95 transition-all duration-150"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={e => {
                    const files = Array.from(e.target.files || []);
                    console.log('Selected files:', files);

                    if (files.length === 0) return;

                    const validFiles = [];
                    const MAX_SIZE = 5 * 1024 * 1024; // 5MB

                    files.forEach(file => {
                      if (file.size > MAX_SIZE) {
                        console.warn(`File ${file.name} melebihi batas 5MB`);
                        alert(`File "${file.name}" terlalu besar (maksimal 5MB).`);
                      } else {
                        validFiles.push(file);
                      }
                    });

                    if (validFiles.length > 0) {
                      setThumbFiles(prev => [...prev, ...validFiles]);
                    }

                    e.target.value = '';
                  }}
                  className="w-full px-3.5 py-3 border border-dashed border-[#D7DBDD] rounded-lg text-xs font-mono text-[#5A6160] bg-[#FAFAFA] cursor-pointer transition-colors duration-200 hover:border-[#1A1A1A]/25 file:mr-3 file:px-3 file:py-1.5 file:border-0 file:bg-black file:text-white file:font-mono file:text-[10px] file:rounded-md file:cursor-pointer"
                />
                {thumbFiles.length > 0 && (
                  <div className="flex flex-col gap-1 border border-[#E5E7EB] rounded-lg p-3.5 bg-light-grey">
                    <span className="font-mono text-[10px] text-[#5A6160]">{thumbFiles.length} file dipilih — ditambahkan ke galeri saat simpan:</span>
                    {thumbFiles.map((f, i) => (
                      <span key={i} className="flex items-center justify-between gap-2 font-mono text-[10px] text-black">
                        <span className="truncate">{f.name}</span>
                        <button
                          type="button"
                          onClick={() => setThumbFiles(prev => prev.filter((_, idx) => idx !== i))}
                          className="shrink-0 text-[#5A6160] hover:text-primary transition-colors duration-150"
                        >
                          Hapus
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-6 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-3.5">
                <label className="flex items-center gap-2 cursor-pointer font-mono text-xs">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={e => setForm({ ...form, featured: e.target.checked })}
                    className="w-4 h-4 rounded accent-[#1A1A1A]"
                  />
                  Featured project
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-mono text-xs">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={e => setForm({ ...form, published: e.target.checked })}
                    className="w-4 h-4 rounded accent-[#1A1A1A]"
                  />
                  Published to catalog
                </label>
              </div>

              {error && (
                <p className="text-xs text-primary bg-primary/5 border border-primary/15 rounded-lg px-3.5 py-2.5">{error}</p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="px-5 py-2.5 bg-white border border-[#E5E7EB] font-mono text-xs rounded-lg hover:bg-light-grey active:scale-[0.98] transition-all duration-150 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 bg-black text-white font-mono text-xs font-bold rounded-lg hover:bg-[#333] active:scale-[0.98] transition-all duration-150 disabled:opacity-50 disabled:active:scale-100"
                >
                  {saving ? 'Saving…' : 'Save Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
    </>
  );
}
