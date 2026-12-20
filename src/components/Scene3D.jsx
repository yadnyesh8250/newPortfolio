import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useLocation } from 'react-router-dom';
import { AdditiveBlending, Color, MathUtils, NormalBlending } from 'three';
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

const STAR_VERT = /* glsl */ `
  uniform float uTravel;
  uniform float uSize;
  uniform float uPixelRatio;
  attribute float aSeed;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    // Smooth GPU Z wrap over 48 units [-34, 14] with zero CPU loop
    p.z = mod(p.z + 34.0 + uTravel * (0.75 + aSeed * 0.5), 48.0) - 34.0;
    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;
    float dist = max(1.0, -mvPos.z);
    gl_PointSize = clamp((uSize * (160.0 / dist)) * uPixelRatio, 1.5, 9.0);
    vAlpha = smoothstep(-34.0, -22.0, p.z) * (1.0 - smoothstep(4.0, 14.0, p.z));
  }
`;

const STAR_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.08, d);
    gl_FragColor = vec4(uColor, soft * vAlpha * uOpacity);
  }
`;

const WAVE_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uAmp;
  uniform float uScroll;
  varying float vElev;

  void main() {
    vec3 p = position;
    float w1 = sin(p.x * 0.36 + uTime * 1.05 + uScroll * 3.0) * uAmp;
    float w2 = cos(p.y * 0.42 - uTime * 0.78) * (uAmp * 0.65);
    p.z += w1 + w2;
    vElev = (w1 + w2) / max(0.01, uAmp * 1.65);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const WAVE_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vElev;

  void main() {
    float alpha = clamp(uOpacity * (0.65 + 0.55 * (vElev * 0.5 + 0.5)), 0.05, 0.7);
    gl_FragColor = vec4(uColor, alpha);
  }
`;

function CosmicStarfield({ shared, reducedMotion }) {
  const matRef = useRef(null);
  const pointsRef = useRef(null);
  const travelRef = useRef(0);
  const count = 900;

  const { positions, seeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const s = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233 + 1.3) * 24634.6345;
      const s3 = Math.sin(i * 39.425 + 2.7) * 19283.4712;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      pos[i * 3] = (r1 - 0.5) * 46;
      pos[i * 3 + 1] = (r2 - 0.5) * 32;
      pos[i * 3 + 2] = (r3 - 0.5) * 48 - 10;
      s[i] = r1;
    }
    return { positions: pos, seeds: s };
  }, []);

  const uniforms = useMemo(
    () => ({
      uTravel: { value: 0 },
      uSize: { value: 0.78 },
      uPixelRatio: { value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1 },
      uColor: { value: new Color('#7ce2ff') },
      uOpacity: { value: 0.72 },
    }),
    [],
  );

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const mat = matRef.current;
    const pts = pointsRef.current;
    if (!mat || !pts) return;

    const audio = audioEngine.getMetrics();
    const speed = reducedMotion ? 0.12 : 0.72 + audio.bass * 3.4 + shared.current.scrollVel * 6.0;
    travelRef.current += delta * speed;

    mat.uniforms.uTravel.value = travelRef.current;
    mat.uniforms.uSize.value = (shared.current.isLight ? 0.92 : 0.76) + audio.high * 0.42 + audio.bass * 0.14;
    mat.uniforms.uColor.value.lerp(shared.current.starColor, 0.08);
    mat.uniforms.uOpacity.value = shared.current.isLight
      ? 0.52 + audio.overall * 0.24
      : 0.72 + audio.overall * 0.24;
    mat.blending = shared.current.isLight ? NormalBlending : AdditiveBlending;

    pts.rotation.z += delta * (reducedMotion ? 0.004 : 0.015 + audio.high * 0.08);
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-aSeed" count={count} array={seeds} itemSize={1} />
      </bufferGeometry>
      <shaderMaterial
        ref={matRef}
        vertexShader={STAR_VERT}
        fragmentShader={STAR_FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </points>
  );
}

function AudioWaveTerrain({ shared, reducedMotion }) {
  const matRef = useRef(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmp: { value: 0.34 },
      uScroll: { value: 0 },
      uColor: { value: new Color('#59d9ff') },
      uOpacity: { value: 0.22 },
    }),
    [],
  );

  useFrame(({ clock }) => {
    const mat = matRef.current;
    if (!mat) return;
    const audio = audioEngine.getMetrics();
    const targetAmp = reducedMotion ? 0.12 : 0.32 + audio.bass * 1.45 + audio.mid * 0.55;

    mat.uniforms.uTime.value = clock.elapsedTime;
    mat.uniforms.uAmp.value = MathUtils.lerp(mat.uniforms.uAmp.value, targetAmp, 0.1);
    mat.uniforms.uScroll.value = shared.current.scroll;
    mat.uniforms.uColor.value.lerp(shared.current.primaryColor, 0.08);
    mat.uniforms.uOpacity.value = shared.current.isLight
      ? 0.2 + audio.overall * 0.22
      : 0.22 + audio.overall * 0.26;
  });

  return (
    <mesh position={[0, -4.4, -9]} rotation={[-Math.PI / 2.25, 0, 0]}>
      <planeGeometry args={[38, 28, 34, 24]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={WAVE_VERT}
        fragmentShader={WAVE_FRAG}
        uniforms={uniforms}
        wireframe
        transparent
        depthWrite={false}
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

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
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
        targetCorePos[1] + scrollSwingY + (reducedMotion ? 0 : Math.sin(t * 0.8) * 0.2),
        0.04,
      );
      groupRef.current.position.z = MathUtils.lerp(
        groupRef.current.position.z,
        targetCorePos[2] - scroll * 2.2,
        0.04,
      );

      const pulseScale = 1 + audio.bass * 0.24;
      groupRef.current.scale.setScalar(MathUtils.lerp(groupRef.current.scale.x, pulseScale, 0.12));
    }

    if (innerRef.current) {
      const spin = reducedMotion ? 0.08 : 0.28 + audio.mid * 1.05;
      innerRef.current.rotation.y += delta * spin;
      innerRef.current.rotation.x += delta * spin * 0.55;
      innerRef.current.material.color.lerp(primaryColor, 0.08);
      innerRef.current.material.emissive.lerp(primaryColor, 0.08);
      innerRef.current.material.emissiveIntensity = (isLight ? 0.28 : 0.5) + audio.overall * 1.0;
      innerRef.current.material.opacity = isLight ? 0.36 : 0.56;
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * (reducedMotion ? 0.1 : 0.4 + audio.bass * 0.85);
      ring1Ref.current.rotation.x = Math.PI / 2.6 + Math.sin(t * 0.5) * 0.25;
      ring1Ref.current.material.color.lerp(primaryColor, 0.08);
      ring1Ref.current.material.opacity = isLight ? 0.28 : 0.46;
    }

    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * (reducedMotion ? 0.08 : 0.32 + audio.high * 1.0);
      ring2Ref.current.rotation.y = Math.cos(t * 0.4) * 0.45;
      ring2Ref.current.material.color.lerp(secondaryColor, 0.08);
      ring2Ref.current.material.opacity = isLight ? 0.24 : 0.38;
    }

    if (shardsRef.current) {
      shardsRef.current.children.forEach((child, idx) => {
        const s = shardOffsets[idx];
        const a = s.angle + t * s.speed * (reducedMotion ? 0.2 : 1 + audio.mid * 0.5);
        child.position.set(
          Math.cos(a) * s.radius,
          s.yOffset + Math.sin(t * 1.4 + idx) * 0.18,
          Math.sin(a) * s.radius,
        );
        child.rotation.x += delta * 0.85;
        child.rotation.y += delta * 1.05;
        child.material.color.lerp(idx % 2 === 0 ? primaryColor : secondaryColor, 0.08);
      });
    }
  });

  return (
    <group ref={groupRef} position={[-5.6, -1.3, -9.2]}>
      <mesh ref={innerRef}>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial
          color="#59d9ff"
          emissive="#59d9ff"
          emissiveIntensity={0.5}
          wireframe
          transparent
          opacity={0.56}
        />
      </mesh>
      <mesh ref={ring1Ref}>
        <torusGeometry args={[1.65, 0.018, 10, 72]} />
        <meshBasicMaterial color="#59d9ff" transparent opacity={0.46} />
      </mesh>
      <mesh ref={ring2Ref}>
        <torusGeometry args={[2.05, 0.014, 10, 72]} />
        <meshBasicMaterial color="#73e295" transparent opacity={0.38} />
      </mesh>
      <group ref={shardsRef}>
        {shardOffsets.map((_, idx) => (
          <mesh key={idx}>
            <octahedronGeometry args={[0.09, 0]} />
            <meshBasicMaterial
              color={idx % 2 === 0 ? '#59d9ff' : '#73e295'}
              transparent
              opacity={0.78}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function SceneRig({ pathname, reducedMotion }) {
  const pointer = useRef({ x: 0, y: 0 });
  const scrollTarget = useRef({ rawY: 0, maxScroll: 1, prev: 0 });

  const shared = useRef({
    scroll: 0,
    scrollVel: 0,
    isLight: false,
    primaryColor: new Color('#59d9ff'),
    secondaryColor: new Color('#73e295'),
    starColor: new Color('#7ce2ff'),
    targetCorePos: [-5.6, -1.3, -9.2],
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
    const measureScroll = () => {
      scrollTarget.current.maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      scrollTarget.current.rawY = window.scrollY;
    };
    const onScroll = () => {
      scrollTarget.current.rawY = window.scrollY;
    };
    const onPointerMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    measureScroll();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measureScroll) : null;
    ro?.observe(document.body);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measureScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measureScroll);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [pathname]);

  useFrame((state) => {
    const st = scrollTarget.current;
    const currentScroll = Math.min(1, Math.max(0, st.rawY / st.maxScroll));
    const vel = Math.abs(currentScroll - st.prev);
    st.prev = currentScroll;

    shared.current.scroll = MathUtils.lerp(shared.current.scroll, currentScroll, 0.08);
    shared.current.scrollVel = MathUtils.lerp(shared.current.scrollVel, vel, 0.12);

    const audio = audioEngine.getMetrics();
    const parallaxScale = reducedMotion ? 0.12 : 0.6;
    const targetX = pointer.current.x * parallaxScale;
    const targetY = -pointer.current.y * (parallaxScale * 0.5) - shared.current.scroll * 1.3;
    const targetZ = 5.4 - shared.current.scroll * 2.1 - audio.bass * 0.3;

    const cam = state.camera;
    cam.position.x = MathUtils.lerp(cam.position.x, targetX, 0.06);
    cam.position.y = MathUtils.lerp(cam.position.y, targetY, 0.06);
    cam.position.z = MathUtils.lerp(cam.position.z, targetZ, 0.06);
    cam.lookAt(0, -shared.current.scroll * 0.85, -6);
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
            dpr={[1, 1.5]}
            camera={{ position: [0, 0, 5.4], fov: 50, near: 0.1, far: 80 }}
            gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
          >
            <SceneRig pathname={pathname} reducedMotion={reducedMotion} />
          </Canvas>
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
