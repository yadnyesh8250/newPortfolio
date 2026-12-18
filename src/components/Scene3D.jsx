import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useLocation } from 'react-router-dom';
import { Color, MathUtils } from 'three';
import ErrorBoundary from './ErrorBoundary';
import { audioEngine } from '../audio/audioEngine';

const DARK_PALETTES = {
  '/': { primary: '#59d9ff', secondary: '#73e295', star: '#7ce2ff', corePos: [-5.6, -1.3, -9.2] },
  '/projects': { primary: '#73e295', secondary: '#59d9ff', star: '#8ff0b0', corePos: [5.4, 1.2, -9.0] },
  '/skills': { primary: '#9a7bff', secondary: '#59d9ff', star: '#b59dff', corePos: [-5.4, 0.8, -9.2] },
  '/credentials': { primary: '#ff9a42', secondary: '#73e295', star: '#ffb770', corePos: [5.2, 0.9, -9.0] },
  '/about': { primary: '#59d9ff', secondary: '#9a7bff', star: '#7ce2ff', corePos: [-5.2, 1.1, -9.0] },
  '/kiro': { primary: '#59d9ff', secondary: '#ff9a42', star: '#7ce2ff', corePos: [5.2, 1.2, -9.0] },
};

const LIGHT_PALETTES = {
  '/': { primary: '#0284c7', secondary: '#059669', star: '#0369a1', corePos: [-5.6, -1.3, -9.2] },
  '/projects': { primary: '#059669', secondary: '#0284c7', star: '#047857', corePos: [5.4, 1.2, -9.0] },
  '/skills': { primary: '#6d28d9', secondary: '#0284c7', star: '#5b21b6', corePos: [-5.4, 0.8, -9.2] },
  '/credentials': { primary: '#d97706', secondary: '#059669', star: '#b45309', corePos: [5.2, 0.9, -9.0] },
  '/about': { primary: '#0284c7', secondary: '#6d28d9', star: '#0369a1', corePos: [-5.2, 1.1, -9.0] },
  '/kiro': { primary: '#0284c7', secondary: '#d97706', star: '#0369a1', corePos: [5.2, 1.2, -9.0] },
};

function CosmicStarfield({ shared, reducedMotion }) {
  const pointsRef = useRef(null);
  const count = 1500;

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233 + 1.3) * 24634.6345;
      const s3 = Math.sin(i * 39.425 + 2.7) * 19283.4712;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      arr[i * 3] = (r1 - 0.5) * 46;
      arr[i * 3 + 1] = (r2 - 0.5) * 32;
      arr[i * 3 + 2] = (r3 - 0.5) * 48 - 10;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;

    const audio = audioEngine.getMetrics();
    const speed = reducedMotion ? 0.15 : 0.75 + audio.bass * 2.8 + shared.current.scrollVel * 4.5;

    const attr = pts.geometry.attributes.position;
    const arr = attr.array;
    for (let i = 0; i < count; i++) {
      const idx = i * 3 + 2;
      arr[idx] += delta * speed;
      if (arr[idx] > 14) {
        arr[idx] = -34;
      }
    }
    attr.needsUpdate = true;

    pts.rotation.z += delta * (reducedMotion ? 0.005 : 0.02 + audio.high * 0.08);
    pts.material.size = (shared.current.isLight ? 0.085 : 0.065) + audio.high * 0.06;
    pts.material.color.lerp(shared.current.starColor, 0.08);
    pts.material.opacity = shared.current.isLight ? 0.52 : 0.72;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#7ce2ff"
        size={0.07}
        sizeAttenuation
        transparent
        opacity={0.72}
        depthWrite={false}
      />
    </points>
  );
}

function AudioWaveTerrain({ shared, reducedMotion }) {
  const meshRef = useRef(null);
  const baseZ = useRef(null);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const geo = mesh.geometry;
    const pos = geo.attributes.position;
    if (!baseZ.current) {
      baseZ.current = new Float32Array(pos.count);
      for (let i = 0; i < pos.count; i++) {
        baseZ.current[i] = pos.getZ(i);
      }
    }

    const t = clock.elapsedTime;
    const audio = audioEngine.getMetrics();
    const amp = reducedMotion ? 0.12 : 0.34 + audio.bass * 1.15 + audio.mid * 0.45;
    const scrollShift = shared.current.scroll * 3.5;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const wave1 = Math.sin(x * 0.38 + t * 1.15 + scrollShift) * amp;
      const wave2 = Math.cos(y * 0.42 - t * 0.85) * (amp * 0.65);
      pos.setZ(i, baseZ.current[i] + wave1 + wave2);
    }
    pos.needsUpdate = true;

    mesh.material.color.lerp(shared.current.primaryColor, 0.08);
    mesh.material.opacity = shared.current.isLight
      ? 0.22 + audio.overall * 0.16
      : 0.22 + audio.overall * 0.18;
  });

  return (
    <mesh
      ref={meshRef}
      position={[0, -4.4, -9]}
      rotation={[-Math.PI / 2.25, 0, 0]}
    >
      <planeGeometry args={[38, 28, 38, 28]} />
      <meshBasicMaterial
        color="#59d9ff"
        wireframe
        transparent
        opacity={0.22}
      />
    </mesh>
  );
}

function JourneyOrb({ shared, reducedMotion }) {
  const groupRef = useRef(null);
  const innerRef = useRef(null);
  const ring1Ref = useRef(null);
  const ring2Ref = useRef(null);
  const shardsRef = useRef(null);

  const shardOffsets = useMemo(
    () =>
      Array.from({ length: 8 }, (_, idx) => {
        const angle = (idx / 8) * Math.PI * 2;
        return {
          angle,
          radius: 2.35 + (idx % 3) * 0.32,
          yOffset: ((idx % 2) - 0.5) * 0.8,
          speed: 0.4 + (idx % 4) * 0.15,
        };
      }),
    [],
  );

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const audio = audioEngine.getMetrics();
    const { scroll, targetCorePos, primaryColor, secondaryColor, isLight } = shared.current;

    if (groupRef.current) {
      const scrollSwingX = Math.sin(scroll * Math.PI * 2.0) * 1.1;
      const scrollSwingY = Math.cos(scroll * Math.PI * 1.5) * 0.55;

      groupRef.current.position.x = MathUtils.lerp(
        groupRef.current.position.x,
        targetCorePos[0] + scrollSwingX,
        0.04,
      );
      groupRef.current.position.y = MathUtils.lerp(
        groupRef.current.position.y,
        targetCorePos[1] + scrollSwingY + (reducedMotion ? 0 : Math.sin(t * 0.8) * 0.22),
        0.04,
      );
      groupRef.current.position.z = MathUtils.lerp(
        groupRef.current.position.z,
        targetCorePos[2] - scroll * 2.4,
        0.04,
      );

      const pulseScale = 1 + audio.bass * 0.26;
      groupRef.current.scale.setScalar(MathUtils.lerp(groupRef.current.scale.x, pulseScale, 0.14));
    }

    if (innerRef.current) {
      const spin = reducedMotion ? 0.08 : 0.32 + audio.mid * 1.2;
      innerRef.current.rotation.y += delta * spin;
      innerRef.current.rotation.x += delta * spin * 0.55;
      innerRef.current.material.color.lerp(primaryColor, 0.08);
      innerRef.current.material.emissive.lerp(primaryColor, 0.08);
      innerRef.current.material.emissiveIntensity = (isLight ? 0.28 : 0.5) + audio.overall * 1.0;
      innerRef.current.material.opacity = isLight ? 0.36 : 0.56;
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * (reducedMotion ? 0.1 : 0.45 + audio.bass * 0.9);
      ring1Ref.current.rotation.x = Math.PI / 2.6 + Math.sin(t * 0.5) * 0.25;
      ring1Ref.current.material.color.lerp(primaryColor, 0.08);
      ring1Ref.current.material.opacity = isLight ? 0.28 : 0.46;
    }

    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * (reducedMotion ? 0.08 : 0.35 + audio.high * 1.1);
      ring2Ref.current.rotation.y = Math.cos(t * 0.4) * 0.45;
      ring2Ref.current.material.color.lerp(secondaryColor, 0.08);
      ring2Ref.current.material.opacity = isLight ? 0.24 : 0.38;
    }

    if (shardsRef.current) {
      shardsRef.current.children.forEach((child, idx) => {
        const s = shardOffsets[idx];
        const a = s.angle + t * s.speed * (reducedMotion ? 0.2 : 1 + audio.mid * 0.6);
        child.position.set(
          Math.cos(a) * s.radius,
          s.yOffset + Math.sin(t * 1.5 + idx) * 0.2,
          Math.sin(a) * s.radius,
        );
        child.rotation.x += delta * 0.9;
        child.rotation.y += delta * 1.1;
        child.material.color.lerp(idx % 2 === 0 ? primaryColor : secondaryColor, 0.08);
      });
    }
  });

  return (
    <group ref={groupRef} position={[-3.4, 0.3, -5.8]}>
      <mesh ref={innerRef}>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial
          color="#59d9ff"
          emissive="#59d9ff"
          emissiveIntensity={0.65}
          wireframe
          transparent
          opacity={0.78}
        />
      </mesh>

      <mesh ref={ring1Ref}>
        <torusGeometry args={[1.65, 0.018, 12, 96]} />
        <meshBasicMaterial color="#59d9ff" transparent opacity={0.65} />
      </mesh>

      <mesh ref={ring2Ref}>
        <torusGeometry args={[2.05, 0.014, 12, 96]} />
        <meshBasicMaterial color="#73e295" transparent opacity={0.5} />
      </mesh>

      <group ref={shardsRef}>
        {shardOffsets.map((_, idx) => (
          <mesh key={idx}>
            <octahedronGeometry args={[0.09, 0]} />
            <meshBasicMaterial
              color={idx % 2 === 0 ? '#59d9ff' : '#73e295'}
              transparent
              opacity={0.8}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function SceneRig({ pathname, reducedMotion }) {
  const pointer = useRef({ x: 0, y: 0 });
  const prevScroll = useRef(0);

  const shared = useRef({
    scroll: 0,
    scrollVel: 0,
    isLight: false,
    primaryColor: new Color('#59d9ff'),
    secondaryColor: new Color('#73e295'),
    starColor: new Color('#7ce2ff'),
    targetCorePos: [-3.4, 0.3, -5.8],
  });

  useEffect(() => {
    const syncPalette = () => {
      const isLight = document.body.dataset.theme === 'light';
      shared.current.isLight = isLight;
      const map = isLight ? LIGHT_PALETTES : DARK_PALETTES;
      const palette = map[pathname] || map['/'];
      shared.current.primaryColor.set(palette.primary);
      shared.current.secondaryColor.set(palette.secondary);
      shared.current.starColor.set(palette.star);
      shared.current.targetCorePos = palette.corePos;
    };

    syncPalette();
    const observer = new MutationObserver(syncPalette);
    observer.observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    const onPointerMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  useFrame((state) => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const currentScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    const vel = Math.abs(currentScroll - prevScroll.current);
    prevScroll.current = currentScroll;

    shared.current.scroll = MathUtils.lerp(shared.current.scroll, currentScroll, 0.08);
    shared.current.scrollVel = MathUtils.lerp(shared.current.scrollVel, vel, 0.14);

    const audio = audioEngine.getMetrics();
    const parallaxScale = reducedMotion ? 0.12 : 0.65;
    const targetX = pointer.current.x * parallaxScale;
    const targetY = -pointer.current.y * (parallaxScale * 0.55) - shared.current.scroll * 1.35;
    const targetZ = 5.4 - shared.current.scroll * 2.2 - audio.bass * 0.35;

    const cam = state.camera;
    cam.position.x = MathUtils.lerp(cam.position.x, targetX, 0.06);
    cam.position.y = MathUtils.lerp(cam.position.y, targetY, 0.06);
    cam.position.z = MathUtils.lerp(cam.position.z, targetZ, 0.06);
    cam.lookAt(0, -shared.current.scroll * 0.9, -6);
  });

  return (
    <>
      <ambientLight intensity={0.55} />
      <pointLight position={[5, 5, 2]} intensity={1.4} color="#59d9ff" />
      <pointLight position={[-6, -3, -4]} intensity={1.1} color="#73e295" />
      <CosmicStarfield shared={shared} reducedMotion={reducedMotion} />
      <AudioWaveTerrain shared={shared} reducedMotion={reducedMotion} />
      <JourneyOrb shared={shared} reducedMotion={reducedMotion} />
    </>
  );
}

export default function Scene3D() {
  const { pathname } = useLocation();
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <div className="global-scene-3d" aria-hidden="true">
      <ErrorBoundary>
        <Suspense fallback={null}>
          <Canvas
            dpr={[1, 1.75]}
            camera={{ position: [0, 0, 5.4], fov: 50, near: 0.1, far: 80 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          >
            <SceneRig pathname={pathname} reducedMotion={reducedMotion} />
          </Canvas>
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
