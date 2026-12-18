import { useEffect, useRef, useState } from 'react';
import {
  Disc3,
  Pause,
  Play,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { audioEngine } from '../audio/audioEngine';

export default function SoundDock() {
  const [audio, setAudio] = useState(() => audioEngine.getState());
  const [expanded, setExpanded] = useState(false);
  const [showPrompt, setShowPrompt] = useState(true);
  const barRefs = useRef([]);
  const moods = audioEngine.getMoods();

  useEffect(() => {
    return audioEngine.subscribe((next) => {
      setAudio(next);
      if (next.hasInteracted) setShowPrompt(false);
    });
  }, []);

  // Animate equalizer bars at 60fps from AnalyserNode without React re-renders
  useEffect(() => {
    let rafId;
    const tick = () => {
      const { bands, playing } = audioEngine.getMetrics();
      for (let i = 0; i < 10; i++) {
        const el = barRefs.current[i];
        if (!el) continue;
        const val = playing ? Math.max(0.16, bands[i] || 0.16) : 0.14;
        el.style.transform = `scaleY(${val.toFixed(3)})`;
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const currentMood = moods.find((m) => m.id === audio.mood) || moods[0];

  return (
    <>
      {showPrompt && !audio.playing && (
        <div className="sound-launch-banner" role="region" aria-label="Ambient Audio Prompt">
          <button
            type="button"
            className="sound-launch-cta"
            onClick={() => audioEngine.play()}
          >
            <Sparkles size={15} />
            <span>Enable 3D Audio-Reactive Soundtrack</span>
            <span className="sound-launch-badge">SYNTH ON</span>
          </button>
          <button
            type="button"
            className="sound-launch-dismiss"
            onClick={() => setShowPrompt(false)}
            aria-label="Dismiss audio prompt"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <aside
        className={`sound-dock ${expanded ? 'expanded' : ''} ${audio.playing ? 'is-playing' : ''}`}
        aria-label="Background Music Controls"
      >
        {expanded && (
          <div className="sound-dock-drawer">
            <div className="sound-drawer-head">
              <span className="sound-drawer-title">
                <Disc3 size={14} className={audio.playing ? 'spin-slow' : ''} />
                AUDIO ENGINE · {currentMood.label.toUpperCase()}
              </span>
              <button
                type="button"
                className="sound-icon-btn"
                onClick={() => setExpanded(false)}
                aria-label="Collapse audio controls"
              >
                <X size={14} />
              </button>
            </div>

            <div className="sound-mood-grid">
              {moods.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`sound-mood-btn ${audio.mood === m.id ? 'active' : ''}`}
                  onClick={() => audioEngine.setMood(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <label className="sound-volume-row">
              <span>Volume</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.02"
                value={audio.muted ? 0 : audio.volume}
                onChange={(e) => audioEngine.setVolume(e.target.value)}
                aria-label="Music volume"
              />
              <code>{audio.muted ? '0%' : `${Math.round(audio.volume * 100)}%`}</code>
            </label>
          </div>
        )}

        <div className="sound-dock-bar">
          <button
            type="button"
            className="sound-play-btn"
            onClick={() => audioEngine.togglePlay()}
            aria-label={audio.playing ? 'Pause background music' : 'Play background music'}
          >
            {audio.playing ? <Pause size={15} /> : <Play size={15} />}
          </button>

          <div className="sound-eq" aria-hidden="true">
            {Array.from({ length: 10 }, (_, idx) => (
              <span
                key={idx}
                ref={(el) => {
                  barRefs.current[idx] = el;
                }}
              />
            ))}
          </div>

          <button
            type="button"
            className="sound-meta-btn"
            onClick={() => setExpanded((v) => !v)}
            title="Switch synth mood & volume"
          >
            <strong>{audio.playing ? currentMood.label : 'Sound Off'}</strong>
            <SlidersHorizontal size={13} />
          </button>

          <button
            type="button"
            className="sound-icon-btn"
            onClick={() => audioEngine.toggleMute()}
            aria-label={audio.muted ? 'Unmute audio' : 'Mute audio'}
          >
            {audio.muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
        </div>
      </aside>
    </>
  );
}
