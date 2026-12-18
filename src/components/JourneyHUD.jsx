import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const CHAPTERS = [
  { id: 'home', code: '01', label: 'Arrival' },
  { id: 'projects', code: '02', label: 'Projects' },
  { id: 'about', code: '03', label: 'Identity' },
  { id: 'experience', code: '04', label: 'Journey' },
  { id: 'contact', code: '05', label: 'Connect' },
];

export default function JourneyHUD() {
  const { pathname } = useLocation();
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState('home');

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
      setProgress(pct);

      if (pathname === '/') {
        const triggerY = window.scrollY + window.innerHeight * 0.36;
        let current = CHAPTERS[0].id;
        for (const ch of CHAPTERS) {
          const el = document.getElementById(ch.id);
          if (el && el.offsetTop <= triggerY) {
            current = ch.id;
          }
        }
        setActiveId(current);
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pathname]);

  const jumpTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <div className="journey-progress-bar" aria-hidden="true">
        <span style={{ width: `${progress}%` }} />
      </div>

      {pathname === '/' && (
        <nav className="journey-rail" aria-label="User Journey Chapters">
          <div className="journey-track" aria-hidden="true">
            <i style={{ height: `${progress}%` }} />
          </div>
          {CHAPTERS.map((ch) => {
            const isActive = activeId === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                className={`journey-step ${isActive ? 'active' : ''}`}
                onClick={() => jumpTo(ch.id)}
                aria-current={isActive ? 'step' : undefined}
              >
                <span className="journey-label">
                  <em>{ch.code}</em> {ch.label}
                </span>
                <span className="journey-dot" />
              </button>
            );
          })}
        </nav>
      )}
    </>
  );
}
