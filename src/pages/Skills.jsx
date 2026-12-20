import { lazy, Suspense, useState } from 'react';
import Card3D from '../components/Card3D';
import Reveal3D from '../components/Reveal3D';

const SkillConstellation3D = lazy(() => import('../components/SkillConstellation3D'));

const groups = [
  {
    name: 'System Design',
    title: 'System Design & Foundations',
    tone: 'cyan',
    text: 'Core engineering fundamentals behind scalable APIs, reliable data modeling, compilers, and maintainable architectures.',
    skills: [
      'System Design',
      'Database Design',
      'DBMS & Indexing',
      'SQL Normalization',
      'REST Architecture',
      'API Failover Design',
      'Caching (Redis)',
      'Data Structures',
      'Algorithms',
      'OOP',
      'Compiler Design (LALR/AST)',
      'Complexity Analysis',
    ],
    glow: 'rgba(89, 217, 255, 0.25)',
  },
  {
    name: 'Frontend & UI',
    title: 'Frontend & UI Engineering',
    tone: 'green',
    text: 'Responsive, accessible, component-driven interfaces with crisp dark/light theme parity and smooth user flows.',
    skills: [
      'React 19',
      'Next.js',
      'JavaScript (ES2024)',
      'TypeScript',
      'Tailwind CSS',
      'HTML5 / CSS3',
      'State Management',
      'Responsive Design',
      'MapLibre GL JS',
      'GeoJSON',
      'UI / UX Craft',
    ],
    glow: 'rgba(115, 226, 149, 0.25)',
  },
  {
    name: 'Backend & Tools',
    title: 'Backend, Databases & Tooling',
    tone: 'amber',
    text: 'APIs, authentication pipelines, relational/NoSQL databases, and deployment workflows backing full-stack products.',
    skills: [
      'Node.js',
      'Express.js',
      'FastAPI',
      'Python',
      'MongoDB',
      'PostgreSQL',
      'Supabase',
      'JWT Auth',
      'Docker',
      'Git & GitHub',
      'GitHub Actions',
      'Vercel',
    ],
    glow: 'rgba(255, 154, 66, 0.25)',
  },
  {
    name: 'AI / ML',
    title: 'AI / ML & Applied Systems',
    tone: 'violet',
    text: 'Applied model work, agent workflows, retrieval pipelines, and intelligent copilot features integrated into real apps.',
    skills: [
      'LangChain',
      'LangGraph',
      'RAG',
      'pgvector',
      'Groq',
      'XGBoost',
      'LSTM',
      'Transformers',
      'AI Policy Copilots',
      'Prompt Engineering',
    ],
    glow: 'rgba(154, 123, 255, 0.25)',
  },
];

const totalSkills = groups.reduce((sum, group) => sum + group.skills.length, 0);

export default function Skills() {
  const [activeGroup, setActiveGroup] = useState('All');

  const visibleGroups =
    activeGroup === 'All' ? groups : groups.filter((g) => g.name === activeGroup);

  const handleSelect = (name) => {
    setActiveGroup((prev) => (prev === name ? 'All' : name));
  };

  return (
    <div className="clone-page subpage forge-page">
      <header className="subpage-hero tall">
        <span className="chapter-tag">SKILLS &amp; ARCHITECTURE</span>
        <p>Expertise</p>
        <h1>The Forge</h1>
        <div className="forge-summary-row">
          <span>{groups.length} Domains</span>
          <span>{totalSkills} Skills</span>
          <span>Full-Stack · System Design · DB · AI</span>
        </div>
      </header>

      <Suspense fallback={<div className="skill-constellation-fallback" />}>
        <SkillConstellation3D activeGroup={activeGroup} onSelectGroup={handleSelect} />
      </Suspense>

      <div className="skill-tabs" role="tablist" aria-label="Filter skill domains">
        <button
          type="button"
          className={activeGroup === 'All' ? 'active' : ''}
          onClick={() => setActiveGroup('All')}
        >
          All ({totalSkills})
        </button>
        {groups.map((group) => (
          <button
            type="button"
            className={`${group.tone} ${activeGroup === group.name ? 'active' : ''}`}
            onClick={() => handleSelect(group.name)}
            key={group.name}
          >
            {group.name} ({group.skills.length})
          </button>
        ))}
      </div>

      <div className="skill-panels">
        {visibleGroups.map((group, idx) => (
          <Reveal3D key={group.name} delay={idx * 70}>
            <Card3D glowColor={group.glow} className={`skill-panel ${group.tone}`}>
              <div className="skill-panel-head">
                <div className="skill-panel-title-wrap">
                  <span className="skill-panel-dot" aria-hidden="true" />
                  <div>
                    <h2>{group.title}</h2>
                    <p>{group.text}</p>
                  </div>
                </div>
                <span className="skill-count-pill">{group.skills.length} skills</span>
              </div>
              <div className="skill-list">
                {group.skills.map((skill) => (
                  <b key={skill}>{skill}</b>
                ))}
              </div>
            </Card3D>
          </Reveal3D>
        ))}
      </div>
    </div>
  );
}
