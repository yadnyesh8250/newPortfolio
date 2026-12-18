import { useRef } from 'react';

export default function Card3D({
  children,
  className = '',
  glowColor = 'rgba(0, 217, 255, 0.24)',
}) {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -9;
    const rotateY = ((x - centerX) / centerX) * 9;

    const px = `${((x / rect.width) * 100).toFixed(1)}%`;
    const py = `${((y / rect.height) * 100).toFixed(1)}%`;

    card.style.setProperty('--sheen-x', px);
    card.style.setProperty('--sheen-y', py);
    card.style.setProperty('--sheen-opacity', '1');
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.018, 1.018, 1.018)`;
    card.style.boxShadow = `0 18px 50px rgba(0, 0, 0, 0.42), 0 0 34px ${glowColor}`;
  };

  const handleMouseLeave = () => {
    const card = cardRef.current;
    if (!card) return;

    card.style.setProperty('--sheen-opacity', '0');
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    card.style.boxShadow = '';
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`holo-card-3d glass-card transition-all duration-200 ease-out ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      <div className="holo-card-sheen" aria-hidden="true" />
      <div style={{ transform: 'translateZ(18px)' }} className="h-full w-full relative z-10">
        {children}
      </div>
    </div>
  );
}
