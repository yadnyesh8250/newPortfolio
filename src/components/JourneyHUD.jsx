import { useEffect, useRef, useState } from 'react';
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
  const [activeId, setActiveId] = useState('home');
  const topBarRef = useRef(null);
  const trackBarRef = useRef(null);
  const activeRef = useRef('home');

  useEffect(() => {
    let rafId = 0;
    let maxScroll = 1;
    let chapterOffsets = [];

    const measure = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (pathname === '/') {
        chapterOffsets = CHAPTERS.map((ch) => {
          const el = document.getElementById(ch.id);
          return { id: ch.id, top: el ? el.offsetTop : 0 };
        });
      } else {
        chapterOffsets = [];
      }
    };

    const update = () => {
      rafId = 0;
      const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      if (topBarRef.current) topBarRef.current.style.width = `${pct.toFixed(2)}%`;
      if (trackBarRef.current) trackBarRef.current.style.height = `${pct.toFixed(2)}%`;

      if (chapterOffsets.length > 0) {
        const triggerY = window.scrollY + window.innerHeight * 0.36;
        let current = chapterOffsets[0].id;
        for (const ch of chapterOffsets) {
          if (ch.top <= triggerY) current = ch.id;
        }
        if (current !== activeRef.current) {
          activeRef.current = current;
          setActiveId(current);
        }
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    measure();
    update();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => {
      measure();
      schedule();
    }) : null;
    ro?.observe(document.body);

    const onResize = () => {
      measure();
      schedule();
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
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
        <span ref={topBarRef} style={{ width: '0%' }} />
      </div>

      {pathname === '/' && (
        <nav className="journey-rail" aria-label="User Journey Chapters">
          <div className="journey-track" aria-hidden="true">
            <i ref={trackBarRef} style={{ height: '0%' }} />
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
