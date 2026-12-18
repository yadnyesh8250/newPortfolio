import { lazy, Suspense } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  BrainCircuit,
  Braces,
  ClipboardList,
  Code2,
  Cpu,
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
  Zap,
} from 'lucide-react';
import { projects } from '../data/projects';
import Card3D from '../components/Card3D';
import Reveal3D from '../components/Reveal3D';

const DeveloperAvatar3D = lazy(() => import('../components/DeveloperAvatar3D'));

const techOrbit = [
  { name: 'React', icon: Braces, angle: -92, radius: 195, color: 'blue' },
  { name: 'Node.js', icon: Cpu, angle: -52, radius: 215, color: 'green' },
  { name: 'JavaScript', label: 'JS', angle: -18, radius: 245, color: 'yellow' },
  { name: 'MongoDB', label: 'DB', angle: 22, radius: 240, color: 'green' },
  { name: 'Git', icon: GitBranch, angle: 56, radius: 220, color: 'orange' },
  { name: 'Express.js', icon: Zap, angle: 90, radius: 200, color: 'green' },
  { name: 'Tailwind', icon: Sparkles, angle: 124, radius: 218, color: 'blue' },
  { name: 'REST APIs', icon: Braces, angle: 160, radius: 245, color: 'blue' },
  { name: 'HTML/CSS', label: '</>', angle: 198, radius: 238, color: 'blue' },
  { name: 'Three.js', icon: Code2, angle: 232, radius: 212, color: 'violet' },
];

const values = [
  {
    title: 'Growth',
    text: 'Passionate about continuously learning modern technologies, AI systems, and compiler internals.',
    icon: Rocket,
    tone: 'violet',
  },
  {
    title: 'Focus',
    text: 'Focused on building scalable, spatial, responsive, and user-friendly full-stack web applications.',
    icon: Search,
    tone: 'cyan',
  },
  {
    title: 'Craft',
    text: 'Dedicated to writing clean code and engineering interactive 3D digital experiences.',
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

export default function Home() {
  return (
    <div className="clone-page">
      <section className="clone-hero" id="home">
        <div className="orbit-field" aria-hidden="true">
          <div className="orbit-ring ring-one" />
          <div className="orbit-ring ring-two" />
          <div className="orbit-ring ring-three" />
          <div className="orbit-ring ring-four" />

          {techOrbit.map((tech, index) => {
            const Icon = tech.icon;

            return (
              <div
                className="orbit-tech"
                style={{
                  '--angle': `${tech.angle}deg`,
                  '--radius': `${tech.radius}px`,
                  '--orbit-delay': `${index * -3.2}s`,
                }}
                key={tech.name}
              >
                <span className={`orbit-icon ${tech.color}`}>
                  {Icon ? <Icon size={18} /> : tech.label}
                </span>

                <span>{tech.name}</span>
              </div>
            );
          })}
        </div>

        <div className="hero-stage">
          <div className="hero-copy">
            <span className="chapter-tag hero-badge">CHAPTER 01 · INTERACTIVE 3D JOURNEY</span>
            <p className="hello">Hello! I&apos;m</p>

            <h1>Yadnyesh Patil</h1>

            <p className="hero-subtitle">
              A passionate <span>Full-Stack</span> Developer
            </p>

            <p className="role">Software Developer · AI &amp; 3D Web Systems</p>

            <div className="hero-loader" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </div>

            <p className="hero-description">
              Building scalable and modern web applications with spatial 3D UI,
              compiler-grade engineering, efficient backends, and responsive experiences.
            </p>

            <div className="hero-actions">
              <a className="pill-action lounge" href="#projects">
                <Rocket size={17} />
                Explore Journey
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

          <Suspense fallback={<div className="hero-avatar hero-avatar-loading" />}>
            <DeveloperAvatar3D />
          </Suspense>
        </div>

        <a className="hero-scroll-cue" href="#projects">
          <span>Scroll to dive deeper</span>
          <ArrowDown size={14} />
        </a>
      </section>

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
          <Reveal3D className="span-3-wrap" delay={0}>
            <Card3D glowColor="rgba(89, 217, 255, 0.22)" className="location-card">
              <div className="card-kicker">
                <MapPin size={13} />
                Location · India
              </div>

              <div className="location-copy">
                <h3>Mumbai, India</h3>
                <p>19.0760° N, 72.8777° E</p>
                <span>GMT+5:30</span>
              </div>

              <div className="map-caption">
                Mumbai · India · GMT+5:30
              </div>
            </Card3D>
          </Reveal3D>

          <Reveal3D className="span-3-wrap" delay={90}>
            <Card3D glowColor="rgba(115, 226, 149, 0.22)" className="about-card">
              <span>/ About</span>

              <p>
                I&apos;m Yadnyesh Manoj Patil, a Computer Science student at NMIMS
                MPSTME passionate about full-stack web development, interactive 3D
                interfaces, compiler design, and AI-driven systems.
              </p>

              <blockquote>
                &ldquo;Building modern digital experiences through code.&rdquo;
              </blockquote>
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
          chapter="CHAPTER 04 · ACADEMIC & INDUSTRY"
          eyebrow="Education & Work"
          title="Experience"
        />

        <div className="experience-grid">
          <Reveal3D delay={0}>
            <Card3D glowColor="rgba(89, 217, 255, 0.22)" className="edu-card">
              <div>
                <span>2025 - 2027</span>

                <h3>Bachelor of Technology</h3>

                <p>Computer Science · MPSTME, Shirpur</p>

                <strong>SVKM&apos;s NMIMS University</strong>
              </div>
            </Card3D>
          </Reveal3D>

          <Reveal3D delay={80}>
            <Card3D glowColor="rgba(89, 217, 255, 0.22)" className="job-card">
              <span>May 2026 - Jun 2026</span>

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

          <Reveal3D delay={160} className="experience-wide">
            <Card3D glowColor="rgba(255, 154, 66, 0.22)" className="job-card">
              <span>Jan 2025 - Mar 2025</span>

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
