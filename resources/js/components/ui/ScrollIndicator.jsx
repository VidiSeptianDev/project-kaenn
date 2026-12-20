import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const Chevron = ({ rotation, opacity }) => (
  <svg
    width="24"
    height="12"
    viewBox="0 0 24 12"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ 
        transform: `rotate(${rotation}deg)`,
        transition: 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
        opacity: opacity
    }}
  >
    <path
      d="M2 1L12 9L22 1"
      stroke="#1A1A1A"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Line = ({ opacity }) => (
  <svg width="24" height="12" viewBox="0 0 24 12" fill="none" xmlns="http://www.w3.org/2000/svg"
    style={{ transition: 'opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1), transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)', opacity: opacity }}>
      <path d="M2 6 L22 6" stroke="#1A1A1A" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export default function ScrollIndicator() {
  const [scrolling, setScrolling] = useState(false);
  const [direction, setDirection] = useState('down');
  const location = useLocation();
  const timerRef = useRef(null);
  const lastScrollY = useRef(0);

  const isAdmin = location.pathname.startsWith('/admin');

  useEffect(() => {
    if (isAdmin) return;

    const onScroll = () => {
      setScrolling(true);
      const currentScrollY = window.scrollY;
      setDirection(currentScrollY > lastScrollY.current ? 'down' : 'up');
      lastScrollY.current = currentScrollY;

      if (timerRef.current) clearTimeout(timerRef.current);
      // Diperpanjang sedikit waktu aktifnya agar transisi tidak terlalu terburu-buru
      timerRef.current = setTimeout(() => setScrolling(false), 800);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isAdmin, location.pathname]);

  if (isAdmin) return null;

  const rotation = direction === 'up' ? 180 : 0;
  const offset = direction === 'down' ? 16 : -16;
  
  const c2Y = scrolling ? offset : 0;
  const c3Y = scrolling ? offset * 2 : 0;

  return (
    <div className="fixed right-6 top-1/2 -translate-y-1/2 z-[9999] pointer-events-none w-10 h-32 flex flex-col items-center justify-center motion-reduce:hidden">
      <div className="relative w-8 h-20 flex flex-col items-center justify-center">
        {/* C1: Line (idle) or Chevron (scrolling) with staggered smooth timing */}
        <div className="absolute top-0">
            <div style={{ opacity: scrolling ? 0 : 1, transform: scrolling ? 'scale(0.8)' : 'scale(1)', transition: 'all 0.6s cubic-bezier(0.22, 1, 0.36, 1)' }}>
              <Line opacity={1} />
            </div>
            <div style={{ opacity: scrolling ? 1 : 0, transform: scrolling ? 'scale(1)' : 'scale(0.8)', position: 'absolute', top: 0, transition: 'all 0.6s cubic-bezier(0.22, 1, 0.36, 1)' }}>
              <Chevron rotation={rotation} opacity={1} />
            </div>
        </div>
        
        {/* C2: Chevron (delayed slightly for cascade feel) */}
        <div className="absolute top-0"
             style={{ 
               transform: `translateY(${c2Y}px)`, 
               opacity: scrolling ? 0.8 : 0,
               transition: 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.05s' 
             }}>
          <Chevron rotation={rotation} opacity={0.8} />
        </div>
        
        {/* C3: Chevron (delayed more for cascade feel) */}
        <div className="absolute top-0"
             style={{ 
               transform: `translateY(${c3Y}px)`, 
               opacity: scrolling ? 0.5 : 0,
               transition: 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.1s' 
             }}>
          <Chevron rotation={rotation} opacity={0.5} />
        </div>
      </div>
    </div>
  );
}
