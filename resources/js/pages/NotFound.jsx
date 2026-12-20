import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="relative min-h-[70vh] flex flex-col items-center justify-center px-6 text-center overflow-hidden">
      {/* Subtle Dot Grid Background */}
      <div 
        className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none" 
        style={{ 
          backgroundImage: 'radial-gradient(#1A1A1A 1px, transparent 1px)', 
          backgroundSize: '24px 24px' 
        }} 
      />

      <div className="relative z-10 flex flex-col items-center gap-2 max-w-lg">
        <p className="font-mono text-[10px] tracking-[0.2em] text-[#5A6160] uppercase">
          Error / Route Not Found
        </p>
        
        <div className="relative my-4">
          <h1 className="text-8xl md:text-[10rem] font-bold tracking-tighter text-neutral-900 leading-none select-none">
            404
          </h1>
          <div className="absolute inset-0 flex items-center justify-center translate-y-4 md:translate-y-6">
            <h2 className="text-lg md:text-xl font-bold bg-white/80 backdrop-blur-sm px-4 py-1 border border-neutral-100 rounded-full shadow-sm text-black">
              This asset or page doesn't exist.
            </h2>
          </div>
        </div>

        <p className="text-[14px] leading-relaxed text-[#5A6160] mt-6 mb-8 max-w-[320px] md:max-w-md">
          The link may be broken, removed, or already sold and permanently delisted from the vault.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <Link
            to="/catalog"
            className="group flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3.5 bg-black text-white text-[13px] font-bold tracking-[0.03em] rounded hover:opacity-90 active:scale-[0.98] transition-all duration-150"
          >
            <Compass className="w-4 h-4" />
            Browse Catalog
          </Link>
          <Link
            to="/"
            className="group flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3.5 bg-white text-black border border-neutral-300 text-[13px] font-bold tracking-[0.03em] rounded hover:bg-neutral-50 active:scale-[0.98] transition-all duration-150"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
