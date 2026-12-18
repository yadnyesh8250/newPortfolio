import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Html, OrbitControls, Sparkles } from '@react-three/drei';
import { MathUtils } from 'three';
import ErrorBoundary from './ErrorBoundary';
import { audioEngine } from '../audio/audioEngine';

const DARK_NODES = [
  { id: 'Foundations', color: '#59d9ff', pos: [-1.45, 0.72, 0.65] },
  { id: 'Languages', color: '#73e295', pos: [1.45, 0.68, 0.55] },
  { id: 'AI / ML', color: '#9a7bff', pos: [-1.25, -0.78, -0.55] },
  { id: 'Tools', color: '#ff9a42', pos: [1.35, -0.72, -0.65] },
];

const LIGHT_NODES = [
  { id: 'Foundations', color: '#0284c7', pos: [-1.45, 0.72, 0.65] },
  { id: 'Languages', color: '#059669', pos: [1.45, 0.68, 0.55] },
  { id: 'AI / ML', color: '#6d28d9', pos: [-1.25, -0.78, -0.55] },
  { id: 'Tools', color: '#d97706', pos: [1.35, -0.72, -0.65] },
];

function ConstellationScene({ activeGroup, onSelectGroup, isLight }) {
  const clusterRef = useRef(null);
  const coreRef = useRef(null);
  const [hovered, setHovered] = useState(null);

  const nodes = isLight ? LIGHT_NODES : DARK_NODES;
  const accent = isLight ? '#0284c7' : '#59d9ff';
  const secondary = isLight ? '#6d28d9' : '#9a7bff';

  const ringPoints = useMemo(() => {
    return Array.from({ length: 14 }, (_, idx) => {
      const a = (idx / 14) * Math.PI * 2;
      return [
        Math.cos(a) * 2.15,
        Math.sin(a * 2) * 0.48,
        Math.sin(a) * 2.15,
      ];
    });
  }, []);

  useFrame((_, delta) => {
    const audio = audioEngine.getMetrics();
    if (clusterRef.current) {
      clusterRef.current.rotation.y += delta * (0.18 + audio.mid * 0.6);
    }
    if (coreRef.current) {
      coreRef.current.rotation.x += delta * 0.35;
      coreRef.current.rotation.y -= delta * 0.42;
      const targetScale = 1 + audio.bass * 0.25;
      coreRef.current.scale.setScalar(
        MathUtils.lerp(coreRef.current.scale.x, targetScale, 0.14),
      );
    }
  });

  return (
    <>
      <ambientLight intensity={isLight ? 0.85 : 0.6} />
      <pointLight position={[4, 4, 4]} intensity={1.8} color={accent} />
      <pointLight position={[-4, -3, -3]} intensity={1.2} color={secondary} />

      <group ref={clusterRef}>
        <mesh ref={coreRef}>
          <octahedronGeometry args={[0.72, 1]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={isLight ? 0.35 : 0.65}
            wireframe
          />
        </mesh>

        <mesh rotation={[Math.PI / 2.2, 0.2, 0]}>
          <torusGeometry args={[2.15, 0.012, 12, 96]} />
          <meshBasicMaterial color={accent} transparent opacity={isLight ? 0.4 : 0.35} />
        </mesh>

        {ringPoints.map((p, idx) => (
          <mesh key={idx} position={p}>
            <sphereGeometry args={[0.045, 12, 12]} />
            <meshBasicMaterial color={idx % 2 === 0 ? accent : secondary} />
          </mesh>
        ))}

        {nodes.map((node) => {
          const isActive = activeGroup === node.id;
          const isHovered = hovered === node.id;
          return (
            <Float key={node.id} speed={2} rotationIntensity={0.25} floatIntensity={0.35}>
              <group position={node.pos}>
                <mesh
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectGroup(node.id);
                  }}
                  onPointerOver={(e) => {
                    e.stopPropagation();
                    setHovered(node.id);
                    document.body.style.cursor = 'pointer';
                  }}
                  onPointerOut={() => {
                    setHovered(null);
                    document.body.style.cursor = '';
                  }}
                  scale={isActive || isHovered ? 1.28 : 1}
                >
                  <icosahedronGeometry args={[0.3, 0]} />
                  <meshStandardMaterial
                    color={node.color}
                    emissive={node.color}
                    emissiveIntensity={isActive ? 1.1 : isLight ? 0.35 : 0.75}
                    roughness={0.22}
                    metalness={0.28}
                  />
                </mesh>
                <Html center distanceFactor={8} position={[0, -0.52, 0]}>
                  <button
                    type="button"
                    className={`skill-node-pill ${isActive ? 'active' : ''}`}
                    style={{ '--node-color': node.color }}
                    onClick={() => onSelectGroup(node.id)}
                  >
                    {node.id}
                  </button>
                </Html>
              </group>
            </Float>
          );
        })}
      </group>

      <Sparkles count={45} scale={[5, 3.2, 4]} size={2} speed={0.35} color={secondary} opacity={isLight ? 0.45 : 0.55} />
      <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} />
    </>
  );
}

export default function SkillConstellation3D({ activeGroup, onSelectGroup }) {
  const [isLight, setIsLight] = useState(
    () => typeof document !== 'undefined' && document.body.dataset.theme === 'light',
  );

  useEffect(() => {
    const syncTheme = () => {
      setIsLight(document.body.dataset.theme === 'light');
    };
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="skill-constellation-wrap">
      <div className="skill-constellation-hint">Drag to orbit · Click any 3D node to filter</div>
      <ErrorBoundary>
        <Suspense fallback={<div className="skill-constellation-fallback" />}>
          <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0.2, 5.4], fov: 44 }} gl={{ alpha: true, antialias: true }}>
            <ConstellationScene activeGroup={activeGroup} onSelectGroup={onSelectGroup} isLight={isLight} />
          </Canvas>
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
