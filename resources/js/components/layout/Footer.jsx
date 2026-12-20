import { Link } from 'react-router-dom';
import { useStats } from '../../hooks/useStats';

export default function Footer() {
  const { stats } = useStats();

  return (
    <footer className="bg-black text-white">
      <div className="container py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="flex flex-col gap-3">
          <span className="flex items-center gap-2">
            <img src="/Kaenn%20Project%20Showcase%20Logo.webp" alt="Project Kaenn" className="h-14 w-auto object-contain mix-blend-screen" />
            <span className="text-[12px] font-bold tracking-[0.08em] text-white">PROJECT KAENN</span>
          </span>
          <p className="text-[13px] leading-[20px] text-grey max-w-[240px]">
            Curated digital products for exclusive ownership. Each project is sold to one buyer only and permanently delisted.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <span className="font-mono text-[10px] tracking-widest text-grey">NAVIGATE</span>
          <Link to="/" className="text-[13px] text-white hover:text-primary transition-colors w-fit">Home</Link>
          <Link to="/catalog" className="text-[13px] text-white hover:text-primary transition-colors w-fit">Catalog</Link>
          <Link to="/admin" className="text-[13px] text-grey hover:text-white transition-colors w-fit">Admin</Link>
        </div>

        <div className="flex flex-col gap-3">
          <span className="font-mono text-[10px] tracking-widest text-grey">LEGAL & POLICIES</span>
          <Link to="/terms" className="text-[13px] text-white hover:text-primary transition-colors w-fit">Terms of Service</Link>
          <Link to="/license-policy" className="text-[13px] text-white hover:text-primary transition-colors w-fit">License Policy</Link>
          <Link to="/refund-policy" className="text-[13px] text-white hover:text-primary transition-colors w-fit">Refund Policy</Link>
          <Link to="/privacy-policy" className="text-[13px] text-white hover:text-primary transition-colors w-fit">Privacy Policy</Link>
        </div>

        <div className="flex flex-col gap-3">
          <span className="font-mono text-[10px] tracking-widest text-grey">VAULT STATUS</span>
          <p className="font-mono text-[11px] tracking-[0.08em] text-white">
            {String(stats.available).padStart(2, '0')} AVAILABLE&nbsp;&nbsp;/&nbsp;&nbsp;{String(stats.sold).padStart(2, '0')} SOLD
          </p>
          <p className="font-mono text-[11px] tracking-[0.08em] text-grey">WHATSAPP: +62 877-9013-0031</p>
        </div>
      </div>

      <div className="border-t border-[#333]">
        <div className="container py-4 flex items-center justify-between">
          <p className="font-mono text-[10px] tracking-[0.08em] text-grey">
            © 2026 PROJECT KAENN. ALL RIGHTS RESERVED.
          </p>
          <p className="font-mono text-[10px] tracking-[0.08em] text-grey hidden md:block">
            EXCLUSIVE 1-OF-1 DIGITAL VAULT
          </p>
        </div>
      </div>
    </footer>
  );
}
