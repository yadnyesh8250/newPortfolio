import { lazy, Suspense, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link as RouterLink } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  BrainCircuit,
  Braces,
  ClipboardList,
  Code2,
  Cpu,
  Download,
  ExternalLink,
  FileText,
  FlaskConical,
  GitBranch,
  GraduationCap,
  Link as LinkIcon,
  Mail,
  MapPin,
  PackageCheck,
  Rocket,
  Search,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { projects } from '../data/projects';
import Card3D from '../components/Card3D';
import Reveal3D from '../components/Reveal3D';

const DeveloperAvatar3D = lazy(() => import('../components/DeveloperAvatar3D'));

const techOrbit = [
  {
    name: 'React',
    icon: Braces,
    color: 'blue',
    category: 'Frontend UI',
    level: 'HackerRank Certified',
    summary:
      'Primary framework for building reactive, component-driven full-stack UIs with React 19, hooks, routing, clean state management, and lazy code-splitting.',
    usedIn: ['RSFA', 'Blogify', 'CampusSync', 'Portfolio'],
  },
  {
    name: 'Node.js',
    icon: Cpu,
    color: 'green',
    category: 'Backend Runtime',
    level: 'Production Stack',
    summary:
      'Powers scalable API servers, authentication pipelines, telemetry integrations, and asynchronous workflows across full-stack MERN applications.',
    usedIn: ['RSFA', 'Blogify', 'CampusSync'],
  },
  {
    name: 'JavaScript',
    label: 'JS',
    color: 'yellow',
    category: 'Core Language',
    level: 'Daily Driver · ES2024',
    summary:
      'Strong fluency in modern ES2024+, async workflows, full-stack TypeScript/JS architecture, and compiler target generation inside ChillLang.',
    usedIn: ['ChillLang', 'DHARA', 'Full-Stack Apps'],
  },
  {
    name: 'MongoDB',
    label: 'DB',
    color: 'green',
    category: 'Database',
    level: 'NoSQL Modeling',
    summary:
      'Document schema modeling, indexing, aggregation pipelines, and reliable data persistence for campus portals, academies, and publishing apps.',
    usedIn: ['RSFA', 'Blogify', 'CampusSync'],
  },
  {
    name: 'Git',
    icon: GitBranch,
    color: 'orange',
    category: 'DevOps & Workflow',
    level: 'Version Control',
    summary:
      'Branching workflows, PR collaboration, clean commit history, and GitHub-integrated deployments via Vercel, GitHub Pages, and Actions.',
    usedIn: ['All Projects', 'Open Source'],
  },
  {
    name: 'Express',
    icon: Zap,
    color: 'green',
    category: 'API Framework',
    level: 'REST Architecture',
    summary:
      'Clean HTTP routing, custom middleware, JWT auth guards, request validation, and structured CRUD REST APIs backing production frontends.',
    usedIn: ['RSFA', 'Blogify', 'CampusSync'],
  },
  {
    name: 'Tailwind',
    icon: Sparkles,
    color: 'blue',
    category: 'UI Engineering',
    level: 'Responsive Design',
    summary:
      'Crafting clean, responsive, accessible interfaces with structured design tokens, component consistency, and crisp dark/light theme parity.',
    usedIn: ['Portfolio', 'Blogify', 'CampusSync'],
  },
  {
    name: 'REST API',
    icon: Braces,
    color: 'blue',
    category: 'Backend Architecture',
    level: 'Integration & Failover',
    summary:
      'Designing clean JSON contracts, stateless auth endpoints, and resilient live telemetry failover (Open-Meteo → OpenWeatherMap → offline).',
    usedIn: ['DHARA', 'Blogify', 'CampusSync'],
  },
  {
    name: 'SQL / DB',
    label: 'SQL',
    color: 'blue',
    category: 'Relational Databases',
    level: 'Schemas & Queries',
    summary:
      'Relational schema design, normalization, joins, indexing, transactions, and query optimization with PostgreSQL, Supabase, and Redis caching.',
    usedIn: ['Backend Systems', 'Data Modeling'],
  },
  {
    name: 'System Design',
    icon: Code2,
    color: 'violet',
    category: 'Architecture',
    level: 'Scalable Systems',
    summary:
      'Structuring full-stack architectures around clear API boundaries, caching, failover handling, audit logging, authentication flows, and maintainability.',
    usedIn: ['DHARA', 'CampusSync', 'RSFA'],
  },
];

const values = [
  {
    title: 'Growth',
    text: 'Continuously sharpening system design, database optimization, backend architecture, and modern UI engineering.',
    icon: Rocket,
    tone: 'violet',
  },
  {
    title: 'Focus',
    text: 'Focused on building scalable APIs, clean data models, reliable architectures, and intuitive user interfaces.',
    icon: Search,
    tone: 'cyan',
  },
  {
    title: 'Craft',
    text: 'Dedicated to writing clean, maintainable code and delivering thoughtful full-stack product experiences.',
    icon: Code2,
    tone: 'amber',
  },
];

const workflow = [
  { label: 'Idea', icon: Sparkles },
  { label: 'Plan', icon: ClipboardList },
  { label: 'Design', icon: BrainCircuit },
  { label: 'Code', icon: Code2 },
  { label: 'Review', icon: Search },
  { label: 'Test', icon: FlaskConical },
  { label: 'Deploy', icon: GraduationCap },
];

const TONE_GLOW = {
  emerald: 'rgba(115, 226, 149, 0.24)',
  cyan: 'rgba(89, 217, 255, 0.26)',
  amber: 'rgba(255, 154, 66, 0.24)',
  violet: 'rgba(154, 123, 255, 0.26)',
};

function SectionHeader({ eyebrow, title, chapter }) {
  return (
    <Reveal3D className="section-heading">
      {chapter && <span className="chapter-tag">{chapter}</span>}
      <p>{eyebrow}</p>
      <h2>{title}</h2>
    </Reveal3D>
  );
}

function Chip({ children, tone = 'cyan' }) {
  return <span className={`clone-chip ${tone}`}>{children}</span>;
}

function computeAnchorStyle(rect) {
  if (!rect || typeof window === 'undefined') return {};
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cardW = Math.min(310, vw - 24);
  const estH = 250;
  const gap = 10;

  let left = rect.left + rect.width / 2 - cardW / 2;
  left = Math.max(12, Math.min(vw - cardW - 12, left));

  let top = rect.bottom + gap;
  let placement = 'below';
  if (top + estH > vh - 16 && rect.top - gap - estH > 72) {
    top = rect.top - gap - estH;
    placement = 'above';
  } else {
    top = Math.max(76, Math.min(vh - estH - 16, top));
  }

  return { top, left, width: cardW, placement };
}

export default function Home() {
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [anchorRect, setAnchorRect] = useState(null);

  useEffect(() => {
    if (!selectedSkill) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedSkill(null);
    };
    const onPointerDown = (e) => {
      if (
        e.target.closest('.skill-popover') ||
        e.target.closest('.orbit-tech')
      ) {
        return;
      }
      setSelectedSkill(null);
    };
    const onScrollOrResize = () => setSelectedSkill(null);

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [selectedSkill]);

  const SelectedIcon = selectedSkill?.icon;
  const popoverPos = selectedSkill ? computeAnchorStyle(anchorRect) : null;

  return (
    <div className="clone-page">
      <section className="clone-hero" id="home">
        <div className="hero-stage">
          <div className="hero-copy">
            <span className="chapter-tag hero-badge">CHAPTER 01 · FULL-STACK &amp; SYSTEM DESIGN</span>
            <p className="hello">Hello! I&apos;m</p>

            <h1>Yadnyesh Patil</h1>

            <p className="hero-subtitle">
              A passionate <span>Full-Stack</span> Developer
            </p>

            <p className="role">System Design · Databases · Backend APIs · UI</p>

            <div className="hero-loader" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </div>

            <p className="hero-description">
              Building scalable full-stack web applications with clean system design,
              reliable database architecture, well-structured APIs, and responsive UI.
            </p>

            <div className="hero-actions">
              <a
                className="pill-action lounge"
                href="/Yadnyesh_Patil_Resume.pdf"
                download="Yadnyesh_Patil_Resume.pdf"
              >
                <Download size={17} />
                Download Resume
              </a>

              <RouterLink className="pill-action resume" to="/credentials">
                <FileText size={17} />
                Credentials
              </RouterLink>

              <a
                className="pill-action source"
                href="https://github.com/yadnyesh8250"
                target="_blank"
                rel="noreferrer"
              >
                <PackageCheck size={17} />
                GitHub
              </a>
            </div>
          </div>

          <div className={`hero-avatar-stage ${selectedSkill ? 'orbit-paused' : ''}`}>
            <div className="orbit-field">
              <div className="orbit-ring ring-inner" aria-hidden="true" />
              <div className="orbit-ring ring-main" aria-hidden="true" />
              <div className="orbit-ring ring-outer" aria-hidden="true" />

              {techOrbit.map((tech, index) => {
                const Icon = tech.icon;
                const angle = -90 + index * (360 / techOrbit.length);
                const isSelected = selectedSkill?.name === tech.name;

                return (
                  <button
                    type="button"
                    className={`orbit-tech ${tech.color} ${isSelected ? 'is-selected' : ''}`}
                    style={{ '--angle': `${angle}deg` }}
                    key={tech.name}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (selectedSkill?.name === tech.name) {
                        setSelectedSkill(null);
                        setAnchorRect(null);
                        return;
                      }
                      setAnchorRect(e.currentTarget.getBoundingClientRect());
                      setSelectedSkill(tech);
                    }}
                    aria-label={`Inspect ${tech.name} skill`}
                    aria-pressed={isSelected}
                    title={`Click to learn about ${tech.name}`}
                  >
                    <span className={`orbit-icon ${tech.color}`}>
                      {Icon ? <Icon size={14} /> : tech.label}
                    </span>
                    <span className="orbit-name">{tech.name}</span>
                  </button>
                );
              })}
            </div>

            <Suspense fallback={<div className="hero-avatar hero-avatar-loading" />}>
              <DeveloperAvatar3D />
            </Suspense>

            <div className="avatar-stage-footer">
              <div className="avatar-nameplate">
                <i />
                <span>Yadnyesh</span>
                <em>DEV</em>
              </div>
              <span className="orbit-click-hint">Click any orbiting skill</span>
            </div>
          </div>
        </div>

        <a className="hero-scroll-cue" href="#projects">
          <span>Scroll to dive deeper</span>
          <ArrowDown size={14} />
        </a>
      </section>

      {selectedSkill &&
        popoverPos &&
        typeof document !== 'undefined' &&
        createPortal(
          <aside
            className={`skill-popover ${selectedSkill.color} ${popoverPos.placement}`}
            style={{
              top: `${popoverPos.top}px`,
              left: `${popoverPos.left}px`,
              width: `${popoverPos.width}px`,
            }}
            role="dialog"
            aria-label={`${selectedSkill.name} details`}
          >
            <button
              type="button"
              className="skill-popup-close"
              aria-label="Close skill info"
              onClick={() => setSelectedSkill(null)}
            >
              <X size={15} />
            </button>

            <div className="skill-popup-header">
              <span className={`orbit-icon skill-popup-icon ${selectedSkill.color}`}>
                {SelectedIcon ? <SelectedIcon size={18} /> : selectedSkill.label}
              </span>
              <div>
                <span className="skill-popup-category">{selectedSkill.category}</span>
                <h3>{selectedSkill.name}</h3>
              </div>
            </div>

            <span className="skill-popup-level">{selectedSkill.level}</span>

            <p className="skill-popup-desc">{selectedSkill.summary}</p>

            <div className="skill-popup-used">
              <span>Used in</span>
              <div className="chip-row">
                {selectedSkill.usedIn.map((proj) => (
                  <span className="mini-chip" key={proj}>
                    {proj}
                  </span>
                ))}
              </div>
            </div>

            <div className="skill-popup-actions">
              <RouterLink
                to="/skills"
                className="skill-popup-link primary"
                onClick={() => setSelectedSkill(null)}
              >
                All Skills <ArrowRight size={13} />
              </RouterLink>
              <RouterLink
                to="/projects"
                className="skill-popup-link"
                onClick={() => setSelectedSkill(null)}
              >
                Projects
              </RouterLink>
            </div>
          </aside>,
          document.body,
        )}

      <section className="clone-section projects-section" id="projects">
        <SectionHeader
          chapter="CHAPTER 02 · SYSTEMS & BUILDS"
          eyebrow="Featured Work"
          title="Projects"
        />

        <div className="project-grid">
          {projects.map((project, idx) => (
            <Reveal3D key={project.title} delay={idx * 75}>
              <Card3D
                glowColor={TONE_GLOW[project.tone] || TONE_GLOW.cyan}
                className={`project-card ${project.tone}`}
              >
                <span className="card-rule" />

                <h3>{project.title}</h3>

                <p>{project.description}</p>

                <div className="chip-row">
                  {project.tags.map((tag) => (
                    <Chip key={tag} tone={project.tone}>
                      {tag}
                    </Chip>
                  ))}
                </div>

                <div className="project-card-actions">
                  <a
                    href={project.code}
                    target="_blank"
                    rel="noreferrer"
                    className="project-action-link"
                    title="View Source Code"
                  >
                    <GitBranch size={13} />
                    Code
                  </a>
                  {project.live ? (
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noreferrer"
                      className="project-action-link live"
                      title="Open Live Application"
                    >
                      <ExternalLink size={13} />
                      Live Demo
                    </a>
                  ) : null}
                </div>
              </Card3D>
            </Reveal3D>
          ))}
        </div>

        <Reveal3D delay={180}>
          <RouterLink className="center-link" to="/projects">
            View All Projects <ArrowRight size={16} />
          </RouterLink>
        </Reveal3D>
      </section>

      <section className="clone-section about-section" id="about">
        <SectionHeader
          chapter="CHAPTER 03 · IDENTITY & PRINCIPLES"
          eyebrow="Who I Am"
          title="About Me"
        />

        <div className="about-grid">
          <Reveal3D className="span-2-wrap" delay={0}>
            <Card3D glowColor="rgba(89, 217, 255, 0.22)" className="about-photo-card">
              <div className="about-photo-frame">
                <img
                  src="/profile.jpg?v=orig"
                  alt="Yadnyesh Patil"
                />
                <span className="about-photo-badge">Yadnyesh Patil</span>
              </div>
            </Card3D>
          </Reveal3D>

          <Reveal3D className="span-4-wrap" delay={90}>
            <Card3D glowColor="rgba(115, 226, 149, 0.22)" className="about-card">
              <div className="about-card-inner">
                <div>
                  <span className="about-kicker">/ About</span>
                  <h3 className="about-title">Yadnyesh Manoj Patil</h3>
                  <small className="about-sub">
                    B.Tech Computer Science · SVKM&apos;s NMIMS MPSTME, Shirpur (2025–2027)
                  </small>

                  <p className="about-bio">
                    Computer Science student focused on full-stack web development,
                    system design, database architecture, and clean UI engineering.
                    I enjoy turning complex requirements into scalable backend APIs,
                    well-modeled databases, and fast, intuitive interfaces.
                  </p>
                </div>

                <div className="about-card-footer">
                  <blockquote>
                    &ldquo;Building modern digital experiences through code.&rdquo;
                  </blockquote>
                  <div className="about-meta-row">
                    <span>
                      <MapPin size={13} />
                      Shirpur, Maharashtra · GMT+5:30
                    </span>
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=SVKM%27s+NMIMS+MPSTME+Shirpur+425405"
                      target="_blank"
                      rel="noreferrer"
                      className="location-map-link"
                    >
                      <ExternalLink size={12} />
                      Campus Map
                    </a>
                  </div>
                </div>
              </div>
            </Card3D>
          </Reveal3D>

          {values.map((value, idx) => {
            const Icon = value.icon;

            return (
              <Reveal3D className="span-2-wrap" key={value.title} delay={140 + idx * 80}>
                <Card3D
                  glowColor={TONE_GLOW[value.tone] || TONE_GLOW.cyan}
                  className={`value-card ${value.tone}`}
                >
                  <Icon size={20} />

                  <h3>{value.title}</h3>

                  <p>{value.text}</p>
                </Card3D>
              </Reveal3D>
            );
          })}
        </div>

        <Reveal3D delay={200}>
          <RouterLink className="center-link" to="/about">
            Know More <ArrowRight size={16} />
          </RouterLink>
        </Reveal3D>
      </section>

      <section className="clone-section experience-section" id="experience">
        <SectionHeader
          chapter="CHAPTER 04 · INTERNSHIPS"
          eyebrow="Work & Experience"
          title="Experience"
        />

        <div className="experience-grid">
          <Reveal3D delay={0}>
            <Card3D glowColor="rgba(255, 154, 66, 0.22)" className="job-card exp-card">
              <div className="exp-card-top">
                <div className="exp-logo clp">
                  <img src="/logos/clp-infotech.png" alt="CLP Infotech logo" />
                </div>
                <div className="exp-meta">
                  <span className="exp-period diploma">During Diploma</span>
                  <time className="exp-date">Jan 2025 – Mar 2025</time>
                </div>
              </div>

              <h3>Digital Marketing Intern</h3>

              <strong>CLP Infotech Private Limited</strong>

              <p>
                Worked on video editing, content creation, social media
                management, Google review handling, and client interaction.
                Created marketing content using CapCut and Canva while assisting
                in digital branding campaigns and online reputation management.
              </p>

              <div className="chip-row">
                {[
                  'Content Creation',
                  'Video Editing',
                  'CapCut',
                  'Canva',
                  'Social Media',
                  'Client Handling',
                ].map((tag) => (
                  <Chip key={tag} tone="amber">
                    {tag}
                  </Chip>
                ))}
              </div>
            </Card3D>
          </Reveal3D>

          <Reveal3D delay={80}>
            <Card3D glowColor="rgba(89, 217, 255, 0.22)" className="job-card exp-card">
              <div className="exp-card-top">
                <div className="exp-logo inamigos">
                  <img src="/logos/inamigos.png" alt="InAmigos Foundation logo" />
                </div>
                <div className="exp-meta">
                  <span className="exp-period degree">During Degree</span>
                  <time className="exp-date">May 2026 – Jun 2026</time>
                </div>
              </div>

              <h3>Web Development Intern</h3>

              <strong>InAmigos Foundation</strong>

              <p>
                Completed a hands-on full-stack web development internship,
                building responsive web interfaces, collaborating in agile
                workflows, and shipping production-ready web modules.
              </p>

              <div className="chip-row">
                {['Web Development', 'React', 'Full Stack', 'Teamwork'].map((tag) => (
                  <Chip key={tag} tone="cyan">
                    {tag}
                  </Chip>
                ))}
              </div>
            </Card3D>
          </Reveal3D>
        </div>
      </section>

      <section className="clone-section reach-section" id="contact">
        <SectionHeader
          chapter="CHAPTER 05 · COLLABORATE"
          eyebrow="Skills · Workflow · Contact"
          title="Reach Out"
        />

        <Reveal3D>
          <div className="contact-panel">
            <p className="panel-title">Workflow</p>

            <div className="workflow-row">
              {workflow.map((item, idx) => {
                const Icon = item.icon;

                return (
                  <div
                    className="workflow-step"
                    key={item.label}
                    style={{ '--step-delay': `${idx * 70}ms` }}
                  >
                    <span>
                      <Icon size={21} />
                    </span>

                    <p>{item.label}</p>
                  </div>
                );
              })}
            </div>

            <div className="contact-bottom">
              <div>
                <p className="panel-title">Hit Me Up</p>

                <div className="contact-links">
                  <a
                    className="mail"
                    href="mailto:yadnyeshpatil8250@gmail.com"
                  >
                    <Mail size={15} />
                    Mail
                  </a>

                  <a
                    href="https://github.com/yadnyesh8250"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <GitBranch size={15} />
                    GitHub
                  </a>

                  <a
                    href="https://linkedin.com/in/yadnyesh-patil"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <LinkIcon size={15} />
                    LinkedIn
                  </a>

                  <RouterLink to="/kiro">
                    <Sparkles size={15} />
                    Ask KIRO AI
                  </RouterLink>
                </div>
              </div>

              <div className="energy-core" aria-hidden="true" />
            </div>
          </div>
        </Reveal3D>
      </section>
    </div>
  );
}
