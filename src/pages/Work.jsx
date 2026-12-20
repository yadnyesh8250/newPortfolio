import { useState } from 'react';
import { ExternalLink, GitBranch } from 'lucide-react';
import { projects } from '../data/projects';
import Card3D from '../components/Card3D';
import Reveal3D from '../components/Reveal3D';

const FILTERS = ['All', 'AI & Real-Time', 'Compilers', 'Full-Stack MERN'];

const TONE_GLOW = {
  emerald: 'rgba(115, 226, 149, 0.25)',
  cyan: 'rgba(89, 217, 255, 0.25)',
  amber: 'rgba(255, 154, 66, 0.25)',
  violet: 'rgba(154, 123, 255, 0.25)',
};

function matchesFilter(project, filter) {
  if (filter === 'All') return true;
  if (filter === 'AI & Real-Time') return project.title.includes('DHARA');
  if (filter === 'Compilers') return project.title.includes('ChillLang');
  if (filter === 'Full-Stack MERN') {
    return (
      project.tags.includes('MongoDB') ||
      project.tags.includes('MERN Stack')
    );
  }
  return true;
}

export default function Work() {
  const [activeFilter, setActiveFilter] = useState('All');
  const filtered = projects.filter((p) => matchesFilter(p, activeFilter));

  return (
    <div className="clone-page subpage">
      <header className="subpage-hero">
        <span className="chapter-tag">ENGINEERING ARCHIVE</span>
        <p>Portfolio</p>
        <h1>Projects</h1>
      </header>

      <div className="credential-filters work-filters">
        {FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            className={activeFilter === filter ? 'active' : ''}
            onClick={() => setActiveFilter(filter)}
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="work-stack">
        {filtered.map((project, index) => (
          <Reveal3D key={project.title} delay={index * 70}>
            <Card3D
              glowColor={TONE_GLOW[project.tone] || TONE_GLOW.cyan}
              className={`work-card ${project.tone}`}
            >
              {project.live ? (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noreferrer"
                  className="work-preview-link"
                  title={`Open live demo of ${project.title}`}
                >
                  <div
                    className="work-preview"
                    aria-hidden="true"
                    style={
                      project.image
                        ? {
                            backgroundImage: `url(${project.image})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center top',
                          }
                        : undefined
                    }
                    role={project.image ? 'img' : undefined}
                  />
                </a>
              ) : (
                <div
                  className="work-preview"
                  aria-hidden="true"
                  style={
                    project.image
                      ? {
                          backgroundImage: `url(${project.image})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center top',
                        }
                      : undefined
                  }
                  role={project.image ? 'img' : undefined}
                />
              )}
              <div className="work-body">
                <h2>{project.title}</h2>
                <p>{project.description}</p>

                {project.features && project.features.length > 0 && (
                  <div className="work-features">
                    <h3 className="work-features-title">Key Architectural Features</h3>
                    <ul className="work-features-list">
                      {project.features.map((feature, idx) => {
                        const colonIdx = feature.indexOf(':');
                        if (colonIdx !== -1) {
                          const heading = feature.slice(0, colonIdx);
                          const rest = feature.slice(colonIdx + 1);
                          return (
                            <li key={idx}>
                              <strong>{heading}:</strong>
                              {rest}
                            </li>
                          );
                        }
                        return <li key={idx}>{feature}</li>;
                      })}
                    </ul>
                  </div>
                )}

                <div className="scope-tabs">
                  {project.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                <div className="work-links">
                  <a href={project.code} target="_blank" rel="noreferrer">
                    <GitBranch size={14} />
                    Code
                  </a>
                  {project.live ? (
                    <a href={project.live} target="_blank" rel="noreferrer" className="work-live-btn">
                      <ExternalLink size={14} />
                      Live Demo
                    </a>
                  ) : null}
                </div>
              </div>
            </Card3D>
          </Reveal3D>
        ))}
      </div>
    </div>
  );
}
