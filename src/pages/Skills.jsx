import { lazy, Suspense, useState } from 'react';
import Card3D from '../components/Card3D';
import Reveal3D from '../components/Reveal3D';

const SkillConstellation3D = lazy(() => import('../components/SkillConstellation3D'));

const groups = [
  {
    name: 'Foundations',
    title: 'Programming Foundations',
    text: 'Core concepts that underpin everything - applied across problem-solving, development, and system design.',
    skills: [
      'Object-Oriented Programming',
      'Data Structures',
      'Algorithms',
      'Complexity Analysis',
      'Linear Algebra',
      'Probability & Statistics',
      'Numerical Methods',
      'Computer Organization',
    ],
    glow: 'rgba(89, 217, 255, 0.25)',
  },
  {
    name: 'Languages',
    title: 'Languages',
    text: 'Daily drivers and research tools for shipping products, notebooks, services, and automation.',
    skills: ['Python', 'JavaScript', 'TypeScript', 'SQL', 'C++', 'Java', 'Bash', 'HTML/CSS'],
    glow: 'rgba(115, 226, 149, 0.25)',
  },
  {
    name: 'AI / ML',
    title: 'AI / ML Systems',
    text: 'Applied model work, agent workflows, retrieval, and inference-focused product features.',
    skills: ['LangChain', 'LangGraph', 'Groq', 'XGBoost', 'LSTM', 'Transformers', 'RAG', 'pgvector'],
    glow: 'rgba(154, 123, 255, 0.25)',
  },
  {
    name: 'Tools',
    title: 'Tools & Platforms',
    text: 'Infrastructure and product platforms for low-cost, production-minded deployments.',
    skills: ['React', 'Next.js', 'Three.js', 'FastAPI', 'Node.js', 'Docker', 'Supabase', 'Redis', 'GitHub Actions'],
    glow: 'rgba(255, 154, 66, 0.25)',
  },
];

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
        <span className="chapter-tag">INTERACTIVE 3D SKILL GALAXY</span>
        <p>Expertise</p>
        <h1>Technical Expertise</h1>
      </header>

      <Suspense fallback={<div className="skill-constellation-fallback" />}>
        <SkillConstellation3D activeGroup={activeGroup} onSelectGroup={handleSelect} />
      </Suspense>

      <div className="skill-tabs">
        <button
          type="button"
          className={activeGroup === 'All' ? 'active' : ''}
          onClick={() => setActiveGroup('All')}
        >
          All
        </button>
        {groups.map((group) => (
          <button
            type="button"
            className={activeGroup === group.name ? 'active' : ''}
            onClick={() => handleSelect(group.name)}
            key={group.name}
          >
            {group.name}
          </button>
        ))}
      </div>

      <div className="skill-panels">
        {visibleGroups.map((group, idx) => (
          <Reveal3D key={group.name} delay={idx * 70}>
            <Card3D glowColor={group.glow} className="skill-panel">
              <div>
                <i />
                <h2>{group.title}</h2>
                <p>{group.text}</p>
              </div>
              <span>{group.skills.length} skills</span>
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
