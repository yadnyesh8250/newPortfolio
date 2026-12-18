import { useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, Sparkles } from '@react-three/drei';
import { Color, MathUtils } from 'three';
import { audioEngine } from '../audio/audioEngine';

function Limb({ side = 1 }) {
  return (
    <group position={[side * 0.67, 0.34, 0]} rotation={[0, 0, side * -0.28]}>
      <mesh castShadow position={[0, -0.22, 0]}>
        <capsuleGeometry args={[0.1, 0.58, 8, 16]} />
        <meshStandardMaterial color="#152026" roughness={0.42} metalness={0.18} />
      </mesh>
      <mesh castShadow position={[side * 0.03, -0.63, 0.02]}>
        <sphereGeometry args={[0.12, 24, 24]} />
        <meshStandardMaterial color="#d9a071" roughness={0.5} />
      </mesh>
    </group>
  );
}

function Leg({ side = 1 }) {
  return (
    <group position={[side * 0.22, -0.92, 0]}>
      <mesh castShadow position={[0, -0.3, 0]}>
        <capsuleGeometry args={[0.13, 0.72, 8, 16]} />
        <meshStandardMaterial color="#18222d" roughness={0.48} metalness={0.12} />
      </mesh>
      <mesh castShadow position={[side * 0.03, -0.77, 0.08]} scale={[1.2, 0.42, 1.55]}>
        <boxGeometry args={[0.28, 0.16, 0.42]} />
        <meshStandardMaterial color="#061014" roughness={0.36} metalness={0.18} />
      </mesh>
    </group>
  );
}

function HologramPanel({ position, rotation, variant = 'primary', bandIndex = 0, themeRef }) {
  const barRef = useRef(null);
  const bgMat = useRef(null);
  const topMat = useRef(null);
  const midMat = useRef(null);
  const botMat = useRef(null);

  useFrame(() => {
    const isLight = themeRef.current.isLight;
    const toneHex =
      variant === 'primary'
        ? isLight
          ? '#0284c7'
          : '#59d9ff'
        : isLight
          ? '#059669'
          : '#73e295';
    const midHex = isLight ? '#0f172a' : '#ffffff';

    if (barRef.current) {
      const { bands, playing } = audioEngine.getMetrics();
      const energy = playing ? bands[bandIndex % bands.length] : 0;
      barRef.current.scale.x = MathUtils.lerp(barRef.current.scale.x, 0.65 + energy * 1.1, 0.18);
    }

    [bgMat.current, topMat.current, botMat.current].forEach((m) => {
      if (!m) return;
      m.color.lerp(new Color(toneHex), 0.1);
      m.emissive.lerp(new Color(toneHex), 0.1);
    });
    if (bgMat.current) bgMat.current.opacity = isLight ? 0.24 : 0.18;
    if (midMat.current) {
      midMat.current.color.lerp(new Color(midHex), 0.1);
      midMat.current.emissive.lerp(new Color(midHex), 0.1);
      midMat.current.emissiveIntensity = isLight ? 0.25 : 0.55;
    }
  });

  return (
    <Float speed={2.2} rotationIntensity={0.18} floatIntensity={0.34}>
      <group position={position} rotation={rotation}>
        <mesh>
          <boxGeometry args={[0.92, 0.52, 0.03]} />
          <meshStandardMaterial
            ref={bgMat}
            color="#59d9ff"
            emissive="#59d9ff"
            emissiveIntensity={0.38}
            transparent
            opacity={0.18}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, 0.11, 0.03]}>
          <boxGeometry args={[0.62, 0.035, 0.018]} />
          <meshStandardMaterial ref={topMat} color="#59d9ff" emissive="#59d9ff" emissiveIntensity={1.05} />
        </mesh>
        <mesh ref={barRef} position={[-0.14, -0.03, 0.03]}>
          <boxGeometry args={[0.38, 0.032, 0.018]} />
          <meshStandardMaterial ref={midMat} color="#ffffff" emissive="#ffffff" emissiveIntensity={0.55} />
        </mesh>
        <mesh position={[0.18, -0.14, 0.03]}>
          <boxGeometry args={[0.42, 0.028, 0.018]} />
          <meshStandardMaterial ref={botMat} color="#59d9ff" emissive="#59d9ff" emissiveIntensity={0.85} />
        </mesh>
      </group>
    </Float>
  );
}

function DeveloperFigure({ pointer, themeRef }) {
  const root = useRef(null);
  const torso = useRef(null);
  const chestCore = useRef(null);
  const head = useRef(null);
  const eyes = useRef(null);
  const halo = useRef(null);
  const haloMat = useRef(null);
  const orbit = useRef(null);
  const ringMat1 = useRef(null);
  const ringMat2 = useRef(null);
  const sat1 = useRef(null);
  const sat2 = useRef(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const px = pointer.current.x;
    const py = pointer.current.y;
    const audio = audioEngine.getMetrics();
    const isLight = themeRef.current.isLight;

    const primary = new Color(isLight ? '#0284c7' : '#59d9ff');
    const secondary = new Color(isLight ? '#059669' : '#73e295');

    if (root.current) {
      root.current.rotation.y = MathUtils.lerp(root.current.rotation.y, px * 0.16, 0.08);
      root.current.position.y = -0.12 + Math.sin(t * 1.7) * 0.03 + audio.bass * 0.07;
    }

    if (torso.current) {
      torso.current.rotation.y = MathUtils.lerp(torso.current.rotation.y, px * 0.24, 0.08);
      torso.current.rotation.x = MathUtils.lerp(torso.current.rotation.x, -py * 0.09, 0.08);
    }

    if (chestCore.current) {
      chestCore.current.emissiveIntensity = 0.4 + audio.bass * 1.8 + Math.sin(t * 3.0) * 0.15;
    }

    if (head.current) {
      head.current.rotation.y = MathUtils.lerp(head.current.rotation.y, px * 0.72, 0.12);
      head.current.rotation.x = MathUtils.lerp(head.current.rotation.x, -py * 0.38, 0.12);
    }

    if (eyes.current) {
      eyes.current.position.x = MathUtils.lerp(eyes.current.position.x, px * 0.025, 0.16);
      eyes.current.position.y = MathUtils.lerp(eyes.current.position.y, -py * 0.018, 0.16);
    }

    if (halo.current) {
      halo.current.rotation.z += 0.008 + audio.high * 0.04;
      halo.current.rotation.y = MathUtils.lerp(halo.current.rotation.y, px * 0.32, 0.08);
      halo.current.scale.setScalar(1 + audio.high * 0.16);
    }

    if (haloMat.current) {
      haloMat.current.color.lerp(primary, 0.1);
      haloMat.current.emissive.lerp(primary, 0.1);
      haloMat.current.emissiveIntensity = (isLight ? 0.85 : 1.2) + audio.overall * 1.9;
    }

    if (orbit.current) {
      orbit.current.rotation.y += 0.004 + audio.mid * 0.025;
      orbit.current.rotation.x = Math.sin(t * 0.42) * 0.09;
      orbit.current.scale.setScalar(1 + audio.bass * 0.12);
    }

    if (ringMat1.current) {
      ringMat1.current.color.lerp(primary, 0.1);
      ringMat1.current.emissive.lerp(primary, 0.1);
      ringMat1.current.emissiveIntensity = 0.8 + audio.bass * 1.6;
    }
    if (ringMat2.current) {
      ringMat2.current.color.lerp(secondary, 0.1);
      ringMat2.current.emissive.lerp(secondary, 0.1);
      ringMat2.current.emissiveIntensity = 0.6 + audio.mid * 1.5;
    }

    if (sat1.current) {
      sat1.current.position.set(Math.cos(t * 1.1) * 1.38, Math.sin(t * 0.7) * 0.3, Math.sin(t * 1.1) * 1.38);
      sat1.current.material.color.lerp(primary, 0.1);
      sat1.current.material.emissive.lerp(primary, 0.1);
    }
    if (sat2.current) {
      sat2.current.position.set(Math.cos(-t * 0.85 + 2.2) * 1.68, Math.cos(t * 0.9) * 0.45, Math.sin(-t * 0.85 + 2.2) * 1.68);
      sat2.current.material.color.lerp(secondary, 0.1);
      sat2.current.material.emissive.lerp(secondary, 0.1);
    }
  });

  return (
    <group ref={root} position={[0, -0.1, 0]} scale={0.86}>
      <group ref={orbit}>
        <mesh rotation={[Math.PI / 2.4, 0, 0]}>
          <torusGeometry args={[1.38, 0.014, 12, 120]} />
          <meshStandardMaterial ref={ringMat1} color="#59d9ff" emissive="#59d9ff" emissiveIntensity={0.95} />
        </mesh>
        <mesh rotation={[Math.PI / 2.2, 0.45, 0.25]}>
          <torusGeometry args={[1.68, 0.01, 12, 120]} />
          <meshStandardMaterial ref={ringMat2} color="#73e295" emissive="#73e295" emissiveIntensity={0.65} />
        </mesh>
        <mesh ref={sat1}>
          <octahedronGeometry args={[0.075, 0]} />
          <meshStandardMaterial color="#59d9ff" emissive="#59d9ff" emissiveIntensity={1.5} />
        </mesh>
        <mesh ref={sat2}>
          <octahedronGeometry args={[0.065, 0]} />
          <meshStandardMaterial color="#73e295" emissive="#73e295" emissiveIntensity={1.4} />
        </mesh>
      </group>

      <group ref={torso}>
        <mesh castShadow position={[0, 0, 0]}>
          <capsuleGeometry args={[0.43, 0.82, 12, 28]} />
          <meshStandardMaterial color="#10191e" roughness={0.38} metalness={0.24} />
        </mesh>
        <mesh castShadow position={[0, 0.05, 0.08]} scale={[0.74, 1, 0.22]}>
          <capsuleGeometry args={[0.36, 0.75, 12, 24]} />
          <meshStandardMaterial color="#0fcbff" emissive="#0fcbff" emissiveIntensity={0.14} roughness={0.36} />
        </mesh>
        <mesh position={[0, 0.42, 0.36]}>
          <boxGeometry args={[0.46, 0.055, 0.04]} />
          <meshStandardMaterial ref={chestCore} color="#effcff" emissive="#59d9ff" emissiveIntensity={0.45} />
        </mesh>

        <Limb side={-1} />
        <Limb side={1} />
        <Leg side={-1} />
        <Leg side={1} />
      </group>

      <mesh castShadow position={[0, 0.82, 0]}>
        <cylinderGeometry args={[0.14, 0.18, 0.2, 24]} />
        <meshStandardMaterial color="#c8895c" roughness={0.55} />
      </mesh>

      <group ref={head} position={[0, 1.08, 0.03]}>
        <mesh castShadow>
          <sphereGeometry args={[0.35, 36, 36]} />
          <meshStandardMaterial color="#d99d70" roughness={0.48} />
        </mesh>
        <mesh castShadow position={[0, 0.19, -0.04]} scale={[1.03, 0.52, 0.96]}>
          <sphereGeometry args={[0.36, 32, 32]} />
          <meshStandardMaterial color="#101418" roughness={0.4} metalness={0.1} />
        </mesh>
        <group ref={eyes} position={[0, 0.04, 0.32]}>
          <mesh position={[-0.12, 0, 0]}>
            <sphereGeometry args={[0.033, 16, 16]} />
            <meshStandardMaterial color="#061014" roughness={0.2} />
          </mesh>
          <mesh position={[0.12, 0, 0]}>
            <sphereGeometry args={[0.033, 16, 16]} />
            <meshStandardMaterial color="#061014" roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.12, 0.006]} scale={[1.1, 0.16, 0.24]}>
            <boxGeometry args={[0.14, 0.045, 0.018]} />
            <meshStandardMaterial color="#6b3328" roughness={0.45} />
          </mesh>
        </group>
        <group ref={halo} position={[0, 0.02, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.48, 0.007, 8, 100]} />
            <meshStandardMaterial ref={haloMat} color="#59d9ff" emissive="#59d9ff" emissiveIntensity={1.3} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export default function DeveloperAvatar3D() {
  const pointer = useRef({ x: 0, y: 0 });
  const themeRef = useRef({ isLight: false });

  useEffect(() => {
    const handlePointerMove = (event) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const syncTheme = () => {
      themeRef.current.isLight = document.body.dataset.theme === 'light';
    };

    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  return (
    <div className="hero-avatar" aria-hidden="true">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.25, 5.2], fov: 39 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.68} />
        <directionalLight position={[3.2, 4.4, 3.2]} intensity={1.15} castShadow />
        <pointLight position={[-2.2, 1.6, 2.5]} color="#59d9ff" intensity={2.2} />
        <pointLight position={[2.5, 0.8, 1.6]} color="#73e295" intensity={1.0} />
        <Float speed={1.4} rotationIntensity={0.08} floatIntensity={0.12}>
          <DeveloperFigure pointer={pointer} themeRef={themeRef} />
        </Float>
        <HologramPanel position={[-1.16, 0.58, -0.18]} rotation={[0.02, 0.58, 0.08]} variant="primary" bandIndex={2} themeRef={themeRef} />
        <HologramPanel position={[1.15, -0.03, 0.02]} rotation={[0.02, -0.58, -0.05]} variant="secondary" bandIndex={7} themeRef={themeRef} />
        <Sparkles count={48} scale={[3.2, 2.7, 1.6]} size={2.5} speed={0.32} color="#0284c7" opacity={0.55} />
        <ContactShadows position={[0, -1.35, 0]} opacity={0.34} scale={4.6} blur={2.4} far={2.8} />
      </Canvas>
    </div>
  );
}
