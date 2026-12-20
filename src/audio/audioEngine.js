// SoundCloud-only background audio controller (Play / Pause)
// Track: https://soundcloud.com/selene-moon-631854831/among-us-ost-main-theme-song

const SOUNDCLOUD_TRACK_URL =
  'https://soundcloud.com/selene-moon-631854831/among-us-ost-main-theme-song';
const SOUNDCLOUD_API_SRC = 'https://w.soundcloud.com/player/api.js';
const IFRAME_ID = 'sc-bg-audio-widget';
const BG_VOLUME = 20; // 20% ambient background volume (0–100)

function removeAllSoundCloudIframes() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll(`iframe#${IFRAME_ID}`).forEach((node) => {
    node.parentNode?.removeChild(node);
  });
}

function loadSoundCloudAPI() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.SC && window.SC.Widget) return Promise.resolve(window.SC);

  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${SOUNDCLOUD_API_SRC}"]`);
    if (existing) {
      const done = () => {
        if (window.SC && window.SC.Widget) resolve(window.SC);
        else reject(new Error('SoundCloud API unavailable'));
      };
      existing.addEventListener('load', done, { once: true });
      existing.addEventListener('error', () => reject(new Error('SoundCloud API blocked')), { once: true });
      window.setTimeout(done, 6000);
      return;
    }

    const script = document.createElement('script');
    script.src = SOUNDCLOUD_API_SRC;
    script.async = true;
    script.onload = () => {
      if (window.SC && window.SC.Widget) resolve(window.SC);
      else reject(new Error('SoundCloud Widget missing'));
    };
    script.onerror = () => reject(new Error('SoundCloud API failed to load'));
    document.head.appendChild(script);
  });
}

class SoundCloudAudioEngine {
  constructor() {
    this.playing = false;
    this.listeners = new Set();
    this.iframe = null;
    this.widget = null;
    this.ready = false;
    this.initPromise = null;
    this.pendingPlay = false;

    this.metrics = {
      bass: 0,
      mid: 0,
      high: 0,
      overall: 0,
      bands: new Array(16).fill(0),
      playing: false,
    };

    if (typeof window !== 'undefined') {
      // Remove any stale iframe left behind from previous HMR/reload
      removeAllSoundCloudIframes();
      window.setTimeout(() => {
        this.ensureWidget();
      }, 250);
    }
  }

  subscribe(listener) {
    this.listeners.add(listener);
    listener(this.playing);
    return () => this.listeners.delete(listener);
  }

  emit() {
    this.listeners.forEach((fn) => fn(this.playing));
  }

  isActive() {
    return this.playing;
  }

  ensureWidget() {
    if (this.widget && this.iframe && document.body.contains(this.iframe)) {
      return Promise.resolve(this.widget);
    }
    if (this.initPromise) return this.initPromise;
    if (typeof document === 'undefined') return Promise.resolve(null);

    this.initPromise = loadSoundCloudAPI()
      .then((SC) => {
        removeAllSoundCloudIframes();

        const iframe = document.createElement('iframe');
        iframe.id = IFRAME_ID;
        iframe.title = 'Among Us OST Background Player';
        iframe.allow = 'autoplay';
        iframe.src =
          `https://w.soundcloud.com/player/?url=${encodeURIComponent(SOUNDCLOUD_TRACK_URL)}` +
          '&auto_play=false&hide_related=true&show_comments=false&show_user=false' +
          '&show_reposts=false&show_teaser=false&visual=false&single_active=true';

        Object.assign(iframe.style, {
          position: 'fixed',
          width: '1px',
          height: '1px',
          bottom: '-20px',
          right: '-20px',
          opacity: '0',
          border: '0',
          pointerEvents: 'none',
          overflow: 'hidden',
        });

        document.body.appendChild(iframe);
        this.iframe = iframe;

        const widget = SC.Widget(iframe);
        this.widget = widget;

        widget.bind(SC.Widget.Events.READY, () => {
          this.ready = true;
          widget.setVolume(BG_VOLUME);
          if (this.playing || this.pendingPlay) {
            this.pendingPlay = false;
            widget.seekTo(0);
            widget.play();
          } else {
            widget.setVolume(0);
            widget.pause();
          }
        });

        // Guard against delayed play after Pause & keep volume low on start
        widget.bind(SC.Widget.Events.PLAY, () => {
          if (!this.playing) {
            widget.setVolume(0);
            widget.pause();
          } else {
            widget.setVolume(BG_VOLUME);
          }
        });

        // Loop only this single main theme track (never advance to related tracks)
        widget.bind(SC.Widget.Events.FINISH, () => {
          if (this.playing) {
            widget.setVolume(BG_VOLUME);
            widget.seekTo(0);
            widget.play();
          }
        });

        return widget;
      })
      .catch(() => {
        this.initPromise = null;
        return null;
      });

    return this.initPromise;
  }

  pause() {
    this.playing = false;
    this.pendingPlay = false;
    this.emit();

    if (this.widget && this.ready) {
      try {
        this.widget.setVolume(0);
        this.widget.pause();
      } catch {
        /* ignore */
      }
    }
  }

  async play() {
    this.playing = true;
    this.emit();

    if (this.widget && this.ready) {
      try {
        this.widget.setVolume(BG_VOLUME);
        this.widget.play();
      } catch {
        /* ignore */
      }
      return;
    }

    this.pendingPlay = true;
    const widget = await this.ensureWidget();
    if (!widget) {
      this.pendingPlay = false;
      this.playing = false;
      this.emit();
      return;
    }

    if (this.playing && this.ready) {
      this.pendingPlay = false;
      try {
        widget.setVolume(BG_VOLUME);
        widget.play();
      } catch {
        /* ignore */
      }
    } else if (!this.playing && this.ready) {
      this.pendingPlay = false;
      try {
        widget.setVolume(0);
        widget.pause();
      } catch {
        /* ignore */
      }
    }
  }

  toggle() {
    if (this.playing) {
      this.pause();
    } else {
      this.play();
    }
  }

  hardStop() {
    this.pause();
    this.widget = null;
    this.iframe = null;
    this.ready = false;
    this.initPromise = null;
    removeAllSoundCloudIframes();
  }

  getMetrics() {
    if (!this.playing) {
      this.metrics.bass *= 0.9;
      this.metrics.mid *= 0.9;
      this.metrics.high *= 0.9;
      this.metrics.overall *= 0.9;
      for (let i = 0; i < 16; i++) {
        this.metrics.bands[i] *= 0.88;
      }
      this.metrics.playing = false;
      return this.metrics;
    }

    // Cross-origin SoundCloud iframe cannot expose raw PCM to Web Audio AnalyserNode,
    // so drive a smooth slow-space pulse while the track is playing.
    const t = performance.now() * 0.001;
    const heartbeat = Math.pow(0.5 + 0.5 * Math.sin(t * 1.45), 2.4);
    const swell = 0.5 + 0.5 * Math.sin(t * 0.42);
    const bass = 0.28 + heartbeat * 0.58;
    const mid = 0.22 + swell * 0.46 + 0.14 * Math.sin(t * 2.1);
    const high = 0.16 + Math.pow(0.5 + 0.5 * Math.sin(t * 0.88 + 1.1), 4.0) * 0.56;
    const overall = bass * 0.48 + mid * 0.34 + high * 0.18;

    this.metrics.bass += (bass - this.metrics.bass) * 0.16;
    this.metrics.mid += (mid - this.metrics.mid) * 0.16;
    this.metrics.high += (high - this.metrics.high) * 0.16;
    this.metrics.overall += (overall - this.metrics.overall) * 0.16;
    this.metrics.playing = true;

    for (let i = 0; i < 16; i++) {
      const target = 0.18 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * (0.9 + i * 0.17) + i * 0.6), 1.8);
      this.metrics.bands[i] += (target - this.metrics.bands[i]) * 0.2;
    }

    return this.metrics;
  }
}

if (typeof globalThis !== 'undefined' && globalThis.__yadnyeshAudioEngine) {
  try {
    globalThis.__yadnyeshAudioEngine.hardStop();
  } catch {
    /* ignore */
  }
}

export const audioEngine = new SoundCloudAudioEngine();

if (typeof globalThis !== 'undefined') {
  globalThis.__yadnyeshAudioEngine = audioEngine;
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    audioEngine.hardStop();
  });
}
