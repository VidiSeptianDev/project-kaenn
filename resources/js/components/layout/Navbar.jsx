import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Navbar() {
  const [isMenuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navRef = useRef(null);
  const indicatorRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const nav = navRef.current;
    const indicator = indicatorRef.current;
    if (!nav || !indicator) return;

    const links = nav.querySelectorAll('.nav-link');
    
    const moveIndicator = (target) => {
      if (!target) {
        indicator.style.opacity = '0';
        return;
      }
      const rect = target.getBoundingClientRect();
      const navRect = nav.getBoundingClientRect();
      
      indicator.style.opacity = '1';
      indicator.style.width = `${rect.width}px`;
      indicator.style.transform = `translateX(${rect.left - navRect.left}px)`;
    };

    const updateToActive = () => {
      const activeLink = Array.from(links).find(link => {
        const href = link.getAttribute('href');
        return href === location.pathname || (href !== '/' && location.pathname.startsWith(href));
      });
      moveIndicator(activeLink);
    };

    // Initial sync
    updateToActive();

    const handleMouseEnter = (e) => moveIndicator(e.currentTarget);
    const handleMouseLeave = () => updateToActive();
    const handleResize = () => updateToActive();

    links.forEach(link => {
      link.addEventListener('mouseenter', handleMouseEnter);
    });
    nav.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('resize', handleResize);

    // Timeout to ensure layout is settled for initial calc
    const t = setTimeout(updateToActive, 100);

    return () => {
      clearTimeout(t);
      links.forEach(link => {
        link.removeEventListener('mouseenter', handleMouseEnter);
      });
      nav.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', handleResize);
    };
  }, [location.pathname]);

  return (
    <nav className={`sticky top-0 z-[100] bg-white border-b border-[#E5E7EB] transition-shadow duration-300 ${scrolled ? 'shadow-[0_6px_16px_rgba(0,0,0,0.06)]' : ''}`}>
      <div className="container h-[56px] flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <img src="/kaenn-logo-dark.png" alt="Project Kaenn" className="h-11 w-auto object-contain" />
          <span className="text-[12px] font-bold tracking-[0.08em] text-black uppercase">PROJECT KAENN</span>
        </Link>

        <div className="relative hidden md:flex items-center gap-10 h-full" ref={navRef}>
          <Link to="/" className="nav-link text-sm font-medium text-black hover:text-primary transition-colors duration-200 py-4">Home</Link>
          <Link to="/catalog" className="nav-link text-sm font-medium text-black hover:text-primary transition-colors duration-200 py-4">Catalog</Link>
          
          {/* Magic Line Indicator */}
          <div 
            ref={indicatorRef}
            className="absolute bottom-0 left-0 h-[2px] bg-primary transition-all duration-300 ease-out pointer-events-none opacity-0"
            style={{ willChange: 'transform, width' }}
          />
        </div>

        <div className="flex items-center gap-4">
          <button
            className="md:hidden w-8 h-8 flex flex-col items-center justify-center gap-1.5"
            aria-label="Toggle mobile menu"
            onClick={() => setMenuOpen(!isMenuOpen)}
          >
            <span className={`w-5 h-[1.5px] bg-black transition-transform ${isMenuOpen ? 'rotate-45 translate-y-[7.5px]' : ''}`} />
            <span className={`w-5 h-[1.5px] bg-black transition-transform ${isMenuOpen ? '-rotate-45 -translate-y-[1.5px]' : ''}`} />
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div className="md:hidden bg-white border-b border-[#E5E7EB] px-6 py-4 flex flex-col gap-4 animate-overlay">
          <Link to="/" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-black hover:text-primary transition-colors duration-200">Home</Link>
          <Link to="/catalog" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-black hover:text-primary transition-colors duration-200">Catalog</Link>
        </div>
      )}
    </nav>
  );
}
