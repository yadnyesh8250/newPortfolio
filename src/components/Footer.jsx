import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="clone-footer">
      <span>© 2026 yadnyesh.readme · Full-Stack · System Design · UI</span>
      <nav>
        <Link to="/projects">Projects</Link>
        <Link to="/skills">Forge</Link>
        <Link to="/credentials">Credentials</Link>
        <Link to="/kiro">KIRO</Link>
      </nav>
    </footer>
  );
}
