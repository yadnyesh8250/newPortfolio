import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Bot, Home, Menu, Moon, SunMedium, Volume2, VolumeX, X } from 'lucide-react';
import { audioEngine } from '../audio/audioEngine';

const navItems = [
  { name: 'PROJECTS', path: '/projects' },
  { name: 'CREDENTIALS', path: '/credentials' },
  { name: 'FORGE', path: '/skills' },
  { name: 'PERSONA', path: '/about' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [soundOn, setSoundOn] = useState(() => audioEngine.isActive());

  useEffect(() => {
    document.body.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    return audioEngine.subscribe(setSoundOn);
  }, []);

  const nextTheme = theme === 'dark' ? 'light' : 'dark';

  return (
    <header className="site-nav-wrap">
      <nav className="site-nav">
        <NavLink className="brand" to="/" onClick={() => setOpen(false)}>
          yadnyesh.readme
        </NavLink>
        <NavLink className="home-pill" to="/" aria-label="Home" onClick={() => setOpen(false)}>
          <Home size={18} />
        </NavLink>
        <span className="nav-divider" />
        <div className={`nav-links ${open ? 'open' : ''}`}>
          {navItems.map((item) => (
            <NavLink key={item.name} to={item.path} onClick={() => setOpen(false)}>
              {item.name}
            </NavLink>
          ))}
          <NavLink className="kiro-pill" to="/kiro" onClick={() => setOpen(false)}>
            <Bot size={14} />
            KIRO
          </NavLink>
          <button
            className={`sound-pill ${soundOn ? 'active' : ''}`}
            type="button"
            aria-label={soundOn ? 'Mute background sound' : 'Unmute background sound'}
            aria-pressed={soundOn}
            title={soundOn ? 'Mute sound' : 'Unmute sound'}
            onClick={() => audioEngine.toggle()}
          >
            {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button
            className="theme-pill"
            type="button"
            aria-label={`Switch to ${nextTheme} mode`}
            onClick={() => setTheme(nextTheme)}
          >
            {theme === 'dark' ? <Moon size={14} /> : <SunMedium size={15} />}
            {theme.toUpperCase()}
          </button>
        </div>
        <button className="menu-button" type="button" aria-label="Toggle menu" onClick={() => setOpen((value) => !value)}>
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
      </nav>
    </header>
  );
}
