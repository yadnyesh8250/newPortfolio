import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Award, ExternalLink, X } from 'lucide-react';
import Reveal3D from '../components/Reveal3D';

const certs = [
  {
    title: 'ET AI Hackathon 2.0',
    issuer: 'The Economic Times',
    category: 'Hackathons',
    categoryLabel: 'Hackathon',
    date: '26 Aug 2026',
    tags: ['GenAI', 'AI Hackathon', 'LLMs', 'Innovation'],
    tone: 'amber',
    image: '/certificates/et_ai_hackathon.png',
  },
  {
    title: 'Web Development Internship',
    issuer: 'InAmigos Foundation',
    category: 'Internships',
    categoryLabel: 'Internship',
    date: '22 Jun 2026',
    tags: ['Web Development', 'Full Stack', 'Internship'],
    tone: 'cyan',
    image: '/certificates/inamigos_internship.png',
  },
  {
    title: 'Frontend Developer (React)',
    issuer: 'HackerRank',
    category: 'Certifications',
    categoryLabel: 'Certification',
    date: '02 Jun 2026',
    tags: ['React', 'Frontend', 'JavaScript', 'HackerRank'],
    tone: 'green',
    image: '/certificates/hackerrank_react.png',
    verifyUrl: 'https://www.hackerrank.com/certificates/8cbeba672022',
    credentialId: '8CBEBA672022',
  },
  {
    title: 'AI Foundations',
    issuer: 'IBM-SkillsBuild',
    category: 'Certifications',
    categoryLabel: 'Certification',
    date: '23 May 2026',
    tags: ['Artificial Intelligence', 'Machine Learning', 'GenAI', 'IBM'],
    tone: 'violet',
    image: '/certificates/ibm_ai_foundations.png',
    verifyUrl: 'https://www.credly.com/badges/293b537b-4b28-402d-adbc-c5324fb37094',
    credentialId: '293b537b-4b28-402d-adbc-c5324fb37094',
  },
  {
    title: "CODE VYUH - AMBIORA '26",
    issuer: 'GDGoC NMIMS',
    category: 'Events',
    categoryLabel: 'Event',
    date: '28 Mar 2026',
    tags: ['Google Tech', 'Problem Solving', 'Innovation'],
    tone: 'green',
    image: '/certificates/code_vyuh.png',
  },
  {
    title: 'IIT Gandhinagar Hackathon',
    issuer: 'IIT Gandhinagar',
    category: 'Hackathons',
    categoryLabel: 'Hackathon',
    date: '08 Feb 2026',
    tags: ['Team Brain.exe', 'AI Domain', 'Codeversity 2026'],
    tone: 'amber',
    image: '/certificates/image.png',
  },
];

const CATEGORIES = ['All', 'Hackathons', 'Certifications', 'Internships', 'Events'];

export default function Credentials() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeCert, setActiveCert] = useState(null);

  const categoryCounts = certs.reduce((counts, { category }) => {
    counts[category] = (counts[category] || 0) + 1;
    return counts;
  }, {});

  const filteredCerts =
    selectedCategory === 'All'
      ? certs
      : certs.filter((cert) => cert.category === selectedCategory);

  useEffect(() => {
    if (!activeCert) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActiveCert(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCert]);

  return (
    <div className="clone-page subpage credentials-page">
      <header className="credential-hero">
        <span className="chapter-tag">VERIFIED ACHIEVEMENTS</span>
        <p>Achievements</p>
        <h1>My Credentials</h1>
        <div className="forge-summary-row credential-summary-row">
          <span>{certs.length} Certificates</span>
          <span>{CATEGORIES.length - 1} Categories</span>
          <span>Click any certificate to expand</span>
        </div>
      </header>

      <div className="credential-filters" role="tablist" aria-label="Filter certificates by category">
        {CATEGORIES.map((category) => {
          const count = category === 'All' ? certs.length : categoryCounts[category] || 0;
          return (
            <button
              className={selectedCategory === category ? 'active' : ''}
              type="button"
              key={category}
              onClick={() => setSelectedCategory(category)}
            >
              {category} ({count})
            </button>
          );
        })}
      </div>

      <div className="year-row">
        <span>2026</span>
        <i />
        <em>
          {filteredCerts.length} certificate{filteredCerts.length === 1 ? '' : 's'}
        </em>
      </div>

      <div className="cert-grid">
        {filteredCerts.map((cert, idx) => (
          <Reveal3D key={cert.title} delay={idx * 55}>
            <article
              className={`cert-card ${cert.tone}`}
              onClick={() => setActiveCert(cert)}
              tabIndex={0}
              role="button"
              aria-label={`View ${cert.title} certificate from ${cert.issuer}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveCert(cert);
                }
              }}
            >
              <div className="cert-preview-frame">
                <img
                  src={cert.image}
                  alt={`${cert.title} certificate`}
                  loading="lazy"
                />
              </div>

              <div className="cert-body">
                <div className="cert-meta-row">
                  <span className={`cert-category-badge ${cert.tone}`}>
                    {cert.categoryLabel}
                  </span>
                  <time>{cert.date}</time>
                </div>

                <div className="cert-info">
                  <h2>{cert.title}</h2>
                  <p>{cert.issuer}</p>
                </div>

                <div className="chip-row">
                  {cert.tags.map((tag) => (
                    <span className="mini-chip" key={tag}>
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="cert-card-footer">
                  {cert.credentialId ? (
                    <span className="cert-id-hint">ID: {cert.credentialId.slice(0, 12)}</span>
                  ) : (
                    <span className="cert-verified-hint">
                      <Award size={12} />
                      Verified
                    </span>
                  )}

                  <div className="cert-actions">
                    {cert.verifyUrl && (
                      <a
                        href={cert.verifyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="cert-verify-link"
                        onClick={(e) => e.stopPropagation()}
                        title="Verify online"
                      >
                        <ExternalLink size={12} />
                        Verify
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </article>
          </Reveal3D>
        ))}
      </div>

      {activeCert &&
        createPortal(
          <div
            className="cert-modal-backdrop"
            onClick={() => setActiveCert(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`${activeCert.title} certificate`}
          >
            <div
              className="cert-modal-content"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="cert-modal-close"
                type="button"
                onClick={() => setActiveCert(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>

              <div className="cert-modal-image-wrap">
                <img
                  src={activeCert.image}
                  alt={`${activeCert.title} certificate preview`}
                  className="cert-modal-image"
                />
              </div>

              <div className="cert-modal-body">
                <div className="cert-modal-header">
                  <div>
                    <span className="cert-modal-issuer">
                      {activeCert.categoryLabel} · {activeCert.issuer}
                    </span>
                    <h3 className="cert-modal-title">{activeCert.title}</h3>
                  </div>
                  <time className="cert-modal-date">{activeCert.date}</time>
                </div>

                {activeCert.credentialId && (
                  <p className="cert-modal-id">
                    <strong>Credential ID:</strong>{' '}
                    <code>{activeCert.credentialId}</code>
                  </p>
                )}

                <div className="chip-row" style={{ marginTop: '12px' }}>
                  {activeCert.tags.map((tag) => (
                    <span className="mini-chip" key={tag}>
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="cert-modal-footer">
                  {activeCert.verifyUrl ? (
                    <a
                      href={activeCert.verifyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="cert-modal-verify-btn"
                    >
                      <ExternalLink size={15} />
                      Verify Credential Online
                    </a>
                  ) : (
                    <span className="cert-modal-verified-badge">
                      <Award size={15} />
                      Verified Credential
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
