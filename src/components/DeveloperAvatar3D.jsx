import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, Sparkles } from '@react-three/drei';
import { Color, LatheGeometry, MathUtils, Vector2 } from 'three';
import { audioEngine } from '../audio/audioEngine';

function createHoodieGeometry() {
  const points = [
    new Vector2(0.01, -0.58),
    new Vector2(0.32, -0.58),
    new Vector2(0.37, -0.52),
    new Vector2(0.36, -0.36),
    new Vector2(0.39, -0.14),
    new Vector2(0.45, 0.14),
    new Vector2(0.49, 0.34),
    new Vector2(0.44, 0.48),
    new Vector2(0.28, 0.56),
    new Vector2(0.18, 0.59),
    new Vector2(0.01, 0.59),
  ];
  const geo = new LatheGeometry(points, 36);
  geo.scale(1.06, 1.0, 0.68);
  geo.computeVertexNormals();
  return geo;
}

function CameraLookRig() {
  useFrame((state) => {
    state.camera.lookAt(0, -0.38, 0);
  });
  return null;
}

function Sneaker({ position, side, accentMatRef }) {
  return (
    <group position={position} rotation={[0, side * 0.12, 0]}>
      {/* Cream rubber midsole */}
      <mesh castShadow position={[0, 0.045, 0.075]}>
        <boxGeometry args={[0.23, 0.09, 0.42]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.62} />
      </mesh>
      <mesh castShadow position={[0, 0.048, 0.27]} scale={[1.0, 0.72, 0.8]}>
        <sphereGeometry args={[0.112, 18, 14]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
      </mesh>
      {/* Upper sneaker body */}
      <mesh castShadow position={[0, 0.125, 0.045]}>
        <boxGeometry args={[0.21, 0.13, 0.32]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.08} />
      </mesh>
      <mesh castShadow position={[0, 0.115, 0.19]} scale={[0.98, 0.65, 1.05]}>
        <sphereGeometry args={[0.106, 18, 14]} />
        <meshStandardMaterial color="#1e293b" roughness={0.48} />
      </mesh>
      {/* Crisp white laces tongue */}
      <mesh position={[0, 0.178, 0.105]} rotation={[0.38, 0, 0]}>
        <boxGeometry args={[0.118, 0.026, 0.14]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
      </mesh>
      {/* Glowing heel accent stripe */}
      <mesh position={[0, 0.11, -0.118]}>
        <boxGeometry args={[0.18, 0.042, 0.022]} />
        <meshStandardMaterial
          ref={accentMatRef}
          color="#59d9ff"
          emissive="#59d9ff"
          emissiveIntensity={0.9}
        />
      </mesh>
    </group>
  );
}

function Hand({ side = 1, skin = '#e8be9e' }) {
  return (
    <group>
      <mesh castShadow scale={[0.88, 1.04, 0.56]}>
        <sphereGeometry args={[0.09, 18, 16]} />
        <meshStandardMaterial color={skin} roughness={0.58} />
      </mesh>
      <mesh castShadow position={[0, -0.08, 0.01]} scale={[0.84, 0.9, 0.52]}>
        <capsuleGeometry args={[0.064, 0.052, 6, 12]} />
        <meshStandardMaterial color={skin} roughness={0.58} />
      </mesh>
      <mesh castShadow position={[-side * 0.072, -0.01, 0.028]} rotation={[0.25, 0, side * 0.44]}>
        <capsuleGeometry args={[0.026, 0.052, 6, 10]} />
        <meshStandardMaterial color={skin} roughness={0.58} />
      </mesh>
    </group>
  );
}

function FloatingTablet({ screenMatRef }) {
  return (
    <group position={[0.04, -0.04, 0.18]} rotation={[-0.38, 0.34, -0.1]}>
      <mesh castShadow>
        <boxGeometry args={[0.52, 0.35, 0.024]} />
        <meshStandardMaterial color="#1f2937" roughness={0.32} metalness={0.62} />
      </mesh>
      <mesh position={[0, 0, 0.014]}>
        <planeGeometry args={[0.47, 0.295]} />
        <meshStandardMaterial
          ref={screenMatRef}
          color="#59d9ff"
          emissive="#59d9ff"
          emissiveIntensity={0.68}
          roughness={0.2}
        />
      </mesh>
      {/* Tiny code syntax bars */}
      <mesh position={[-0.095, 0.072, 0.017]}>
        <planeGeometry args={[0.2, 0.022]} />
        <meshBasicMaterial color="#0f172a" />
      </mesh>
      <mesh position={[-0.035, 0.018, 0.017]}>
        <planeGeometry args={[0.3, 0.02]} />
        <meshBasicMaterial color="#e0f2fe" />
      </mesh>
      <mesh position={[-0.085, -0.038, 0.017]}>
        <planeGeometry args={[0.18, 0.02]} />
        <meshBasicMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0.06, -0.086, 0.017]}>
        <planeGeometry args={[0.2, 0.02]} />
        <meshBasicMaterial color="#73e295" />
      </mesh>
    </group>
  );
}

function OverEarHeadphones({ leftGlowRef, rightGlowRef }) {
  return (
    <group position={[0, 0.03, -0.01]}>
      {/* Padded headband arching cleanly over the crown above hair base */}
      <mesh castShadow position={[0, 0.04, 0]}>
        <torusGeometry args={[0.425, 0.038, 14, 48, Math.PI]} />
        <meshStandardMaterial color="#18181b" roughness={0.42} metalness={0.48} />
      </mesh>
      {/* Inner soft headband cushion */}
      <mesh position={[0, 0.032, 0]}>
        <torusGeometry args={[0.398, 0.022, 10, 42, Math.PI * 0.74]} />
        <meshStandardMaterial color="#334155" roughness={0.78} />
      </mesh>
      {/* Metallic side sliders/yokes */}
      <mesh position={[-0.415, 0.02, 0]} rotation={[0, 0, -0.08]}>
        <boxGeometry args={[0.026, 0.14, 0.048]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.28} metalness={0.82} />
      </mesh>
      <mesh position={[0.415, 0.02, 0]} rotation={[0, 0, 0.08]}>
        <boxGeometry args={[0.026, 0.14, 0.048]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.28} metalness={0.82} />
      </mesh>

      {/* Left Earcup */}
      <group position={[-0.395, -0.025, 0]}>
        {/* Memory-foam cushion */}
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.105, 0.036, 14, 28]} />
          <meshStandardMaterial color="#27272a" roughness={0.82} />
        </mesh>
        {/* Outer matte cup shell */}
        <mesh castShadow position={[-0.038, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.128, 0.118, 0.068, 28]} />
          <meshStandardMaterial color="#18181b" roughness={0.3} metalness={0.62} />
        </mesh>
        {/* Audio-reactive LED ring */}
        <mesh position={[-0.074, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.082, 0.011, 10, 32]} />
          <meshStandardMaterial ref={leftGlowRef} color="#59d9ff" emissive="#59d9ff" emissiveIntensity={1.25} />
        </mesh>
      </group>

      {/* Right Earcup */}
      <group position={[0.395, -0.025, 0]}>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.105, 0.036, 14, 28]} />
          <meshStandardMaterial color="#27272a" roughness={0.82} />
        </mesh>
        <mesh castShadow position={[0.038, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.128, 0.118, 0.068, 28]} />
          <meshStandardMaterial color="#18181b" roughness={0.3} metalness={0.62} />
        </mesh>
        <mesh position={[0.074, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.082, 0.011, 10, 32]} />
          <meshStandardMaterial ref={rightGlowRef} color="#73e295" emissive="#73e295" emissiveIntensity={1.15} />
        </mesh>
      </group>
    </group>
  );
}

function StylishGlasses() {
  const frameColor = '#18181b';
  const metalProps = { color: frameColor, roughness: 0.28, metalness: 0.65 };

  return (
    <group position={[0, 0.048, 0.402]}>
      {/* Left rim (rounded slightly rectangular profile via scaled torus) */}
      <group position={[-0.125, 0, 0]}>
        <mesh scale={[1.1, 0.92, 0.9]}>
          <torusGeometry args={[0.088, 0.0115, 12, 36]} />
          <meshStandardMaterial {...metalProps} />
        </mesh>
        {/* Subtle anti-reflective transparent lens */}
        <mesh position={[0, 0, -0.002]} scale={[1.06, 0.88, 1]}>
          <circleGeometry args={[0.083, 28]} />
          <meshPhysicalMaterial
            color="#bae6fd"
            transparent
            opacity={0.14}
            roughness={0.08}
            metalness={0.1}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Right rim */}
      <group position={[0.125, 0, 0]}>
        <mesh scale={[1.1, 0.92, 0.9]}>
          <torusGeometry args={[0.088, 0.0115, 12, 36]} />
          <meshStandardMaterial {...metalProps} />
        </mesh>
        <mesh position={[0, 0, -0.002]} scale={[1.06, 0.88, 1]}>
          <circleGeometry args={[0.083, 28]} />
          <meshPhysicalMaterial
            color="#bae6fd"
            transparent
            opacity={0.14}
            roughness={0.08}
            metalness={0.1}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Curved nose bridge */}
      <mesh position={[0, 0.018, 0.006]} rotation={[0, 0, Math.PI * 0.14]}>
        <torusGeometry args={[0.032, 0.009, 8, 18, Math.PI * 0.72]} />
        <meshStandardMaterial {...metalProps} />
      </mesh>

      {/* Outer hinge lugs */}
      <mesh position={[-0.228, 0.016, -0.008]}>
        <boxGeometry args={[0.028, 0.016, 0.02]} />
        <meshStandardMaterial {...metalProps} />
      </mesh>
      <mesh position={[0.228, 0.016, -0.008]}>
        <boxGeometry args={[0.028, 0.016, 0.02]} />
        <meshStandardMaterial {...metalProps} />
      </mesh>

      {/* Temple arms extending cleanly back toward ears */}
      <mesh position={[-0.292, -0.004, -0.205]} rotation={[-0.08, 0.28, 0]}>
        <boxGeometry args={[0.013, 0.016, 0.41]} />
        <meshStandardMaterial {...metalProps} />
      </mesh>
      <mesh position={[0.292, -0.004, -0.205]} rotation={[-0.08, -0.28, 0]}>
        <boxGeometry args={[0.013, 0.016, 0.41]} />
        <meshStandardMaterial {...metalProps} />
      </mesh>
    </group>
  );
}

const MESSY_TUFTS = [
  // Front messy bangs & textured fringe sweeping organically over forehead
  { pos: [-0.21, 0.255, 0.245], rot: [-0.52, -0.35, -0.45], scale: [0.95, 0.5, 0.78] },
  { pos: [-0.09, 0.275, 0.29], rot: [-0.62, -0.18, -0.32], scale: [0.9, 0.46, 0.8] },
  { pos: [0.03, 0.265, 0.305], rot: [-0.68, 0.22, 0.28], scale: [0.95, 0.45, 0.78] },
  { pos: [0.16, 0.25, 0.26], rot: [-0.54, 0.38, 0.42], scale: [0.92, 0.48, 0.75] },
  // Messy crown spikes & tousled volume layers (angled cleanly below/around headband)
  { pos: [-0.15, 0.345, 0.16], rot: [-0.32, -0.3, -0.42], scale: [1.1, 0.68, 0.9] },
  { pos: [-0.01, 0.37, 0.19], rot: [-0.38, 0.15, -0.18], scale: [1.05, 0.65, 0.9] },
  { pos: [0.13, 0.35, 0.15], rot: [-0.34, 0.28, 0.35], scale: [1.08, 0.64, 0.9] },
  { pos: [-0.16, 0.33, -0.11], rot: [0.35, -0.25, -0.32], scale: [1.0, 0.62, 0.9] },
  { pos: [0.02, 0.36, -0.14], rot: [0.42, 0.08, 0.15], scale: [1.12, 0.66, 0.92] },
  { pos: [0.18, 0.32, -0.1], rot: [0.38, 0.3, 0.36], scale: [1.0, 0.58, 0.85] },
  // Side tousled flicks framing temples
  { pos: [-0.27, 0.21, 0.13], rot: [-0.22, -0.6, -0.55], scale: [0.7, 0.56, 0.82] },
  { pos: [0.27, 0.21, 0.12], rot: [-0.22, 0.6, 0.55], scale: [0.7, 0.56, 0.82] },
  { pos: [-0.28, 0.16, -0.09], rot: [0.2, -0.55, -0.48], scale: [0.68, 0.52, 0.78] },
  { pos: [0.28, 0.16, -0.09], rot: [0.2, 0.55, 0.48], scale: [0.68, 0.52, 0.78] },
];

function MessyHair() {
  const hairMain = '#17171b';
  const hairHighlight = '#25252d';

  return (
    <group position={[0, 0.04, -0.02]}>
      {/* Base volume crown shell */}
      <mesh castShadow position={[0, 0.13, -0.03]} scale={[1.0, 0.75, 1.02]}>
        <sphereGeometry args={[0.376, 32, 24]} />
        <meshStandardMaterial color={hairMain} roughness={0.68} />
      </mesh>
      {/* Back nape volume */}
      <mesh castShadow position={[0, -0.055, -0.175]} scale={[0.9, 0.82, 0.65]}>
        <sphereGeometry args={[0.33, 24, 18]} />
        <meshStandardMaterial color={hairMain} roughness={0.7} />
      </mesh>
      {/* Slightly tapered temple sides */}
      <mesh position={[-0.315, 0.05, 0.02]} scale={[0.32, 0.68, 0.78]}>
        <sphereGeometry args={[0.2, 16, 12]} />
        <meshStandardMaterial color={hairHighlight} roughness={0.72} />
      </mesh>
      <mesh position={[0.315, 0.05, 0.02]} scale={[0.32, 0.68, 0.78]}>
        <sphereGeometry args={[0.2, 16, 12]} />
        <meshStandardMaterial color={hairHighlight} roughness={0.72} />
      </mesh>
      {/* 14 sculpted messy tousled hair tufts */}
      {MESSY_TUFTS.map((tuft, idx) => (
        <mesh
          key={idx}
          castShadow
          position={tuft.pos}
          rotation={tuft.rot}
          scale={tuft.scale}
        >
          <sphereGeometry args={[0.145, 16, 12]} />
          <meshStandardMaterial
            color={idx % 3 === 0 ? hairHighlight : hairMain}
            roughness={0.6}
          />
        </mesh>
      ))}
    </group>
  );
}

function HologramChip({ position, rotation, variant = 'primary', bandIndex = 0, themeRef }) {
  const barRef = useRef(null);
  const bgMat = useRef(null);
  const topMat = useRef(null);
  const midMat = useRef(null);
  const botMat = useRef(null);
  const targetColor = useRef(new Color('#59d9ff'));
  const midColor = useRef(new Color('#ffffff'));

  useFrame(() => {
    const isLight = themeRef.current.isLight;
    targetColor.current.set(
      variant === 'primary'
        ? isLight
          ? '#0284c7'
          : '#59d9ff'
        : isLight
          ? '#059669'
          : '#73e295',
    );
    midColor.current.set(isLight ? '#0f172a' : '#ffffff');

    if (barRef.current) {
      const { bands, playing } = audioEngine.getMetrics();
      const energy = playing ? bands[bandIndex % bands.length] : 0;
      barRef.current.scale.x = MathUtils.lerp(barRef.current.scale.x, 0.65 + energy * 1.1, 0.18);
    }

    if (bgMat.current) {
      bgMat.current.color.lerp(targetColor.current, 0.1);
      bgMat.current.emissive.lerp(targetColor.current, 0.1);
      bgMat.current.opacity = isLight ? 0.22 : 0.18;
    }
    [topMat.current, botMat.current].forEach((m) => {
      if (!m) return;
      m.color.lerp(targetColor.current, 0.1);
      m.emissive.lerp(targetColor.current, 0.1);
    });
    if (midMat.current) {
      midMat.current.color.lerp(midColor.current, 0.1);
      midMat.current.emissive.lerp(midColor.current, 0.1);
      midMat.current.emissiveIntensity = isLight ? 0.25 : 0.55;
    }
  });

  return (
    <Float speed={2.1} rotationIntensity={0.14} floatIntensity={0.26}>
      <group position={position} rotation={rotation}>
        <mesh>
          <boxGeometry args={[0.72, 0.4, 0.022]} />
          <meshStandardMaterial
            ref={bgMat}
            color="#59d9ff"
            emissive="#59d9ff"
            emissiveIntensity={0.35}
            transparent
            opacity={0.18}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[-0.04, 0.085, 0.022]}>
          <boxGeometry args={[0.48, 0.03, 0.014]} />
          <meshStandardMaterial ref={topMat} color="#59d9ff" emissive="#59d9ff" emissiveIntensity={1.0} />
        </mesh>
        <mesh ref={barRef} position={[-0.09, -0.022, 0.022]}>
          <boxGeometry args={[0.3, 0.026, 0.014]} />
          <meshStandardMaterial ref={midMat} color="#ffffff" emissive="#ffffff" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0.13, -0.11, 0.022]}>
          <boxGeometry args={[0.32, 0.022, 0.014]} />
          <meshStandardMaterial ref={botMat} color="#59d9ff" emissive="#59d9ff" emissiveIntensity={0.85} />
        </mesh>
      </group>
    </Float>
  );
}

function YadnyeshCharacter({ pointer, themeRef }) {
  const hoodieGeo = useMemo(() => createHoodieGeometry(), []);
  useEffect(() => () => hoodieGeo.dispose(), [hoodieGeo]);

  const root = useRef(null);
  const torso = useRef(null);
  const head = useRef(null);
  const eyeLeft = useRef(null);
  const eyeRight = useRef(null);
  const irisGroup = useRef(null);
  const waveArm = useRef(null);
  const hoodieMat = useRef(null);
  const chestGlowMat = useRef(null);
  const headphoneLeftGlow = useRef(null);
  const headphoneRightGlow = useRef(null);
  const tabletScreenMat = useRef(null);
  const shoeAccentL = useRef(null);
  const shoeAccentR = useRef(null);
  const pedestalTopMat = useRef(null);
  const pedestalRing1 = useRef(null);
  const pedestalRing2 = useRef(null);
  const pedestalBaseMat = useRef(null);
  const blinkTimer = useRef(0);

  const primaryCol = useRef(new Color('#59d9ff'));
  const secondaryCol = useRef(new Color('#73e295'));
  const hoodieCol = useRef(new Color('#1e293b'));
  const pedestalCol = useRef(new Color('#0f172a'));

  const skin = '#e8be9e';
  const skinShadow = '#d8aa88';
  const hair = '#18181b';
  const pants = '#2c3a4d';

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = clock.elapsedTime;
    const px = pointer.current.x;
    const py = pointer.current.y;
    const audio = audioEngine.getMetrics();
    const isLight = themeRef.current.isLight;

    primaryCol.current.set(isLight ? '#0284c7' : '#59d9ff');
    secondaryCol.current.set(isLight ? '#059669' : '#73e295');
    hoodieCol.current.set(isLight ? '#1e3a5f' : '#1e293b');
    pedestalCol.current.set(isLight ? '#334155' : '#0f172a');

    if (root.current) {
      root.current.rotation.y = MathUtils.lerp(root.current.rotation.y, px * 0.16, 0.06);
      root.current.position.y = -0.14 + Math.sin(t * 1.55) * 0.018 + audio.bass * 0.028;
    }

    if (torso.current) {
      const breath = 1 + Math.sin(t * 2.0) * 0.014;
      torso.current.scale.set(1, breath, 1);
      torso.current.rotation.y = MathUtils.lerp(torso.current.rotation.y, px * 0.16, 0.08);
      torso.current.rotation.x = MathUtils.lerp(torso.current.rotation.x, -py * 0.05, 0.08);
    }

    if (head.current) {
      head.current.rotation.y = MathUtils.lerp(head.current.rotation.y, px * 0.54, 0.1);
      head.current.rotation.x = MathUtils.lerp(head.current.rotation.x, -py * 0.24, 0.1);
      head.current.rotation.z = Math.sin(t * 1.1) * 0.024;
    }

    if (irisGroup.current) {
      irisGroup.current.position.x = MathUtils.lerp(irisGroup.current.position.x, px * 0.015, 0.16);
      irisGroup.current.position.y = MathUtils.lerp(irisGroup.current.position.y, -py * 0.011, 0.16);
    }

    blinkTimer.current += delta;
    const cycle = blinkTimer.current % 3.8;
    let blinkScaleY = 1;
    if (cycle > 3.62 && cycle < 3.78) {
      const p = (cycle - 3.62) / 0.16;
      blinkScaleY = Math.max(0.08, Math.abs(Math.cos(p * Math.PI)));
    }
    if (eyeLeft.current) eyeLeft.current.scale.y = blinkScaleY;
    if (eyeRight.current) eyeRight.current.scale.y = blinkScaleY;

    if (waveArm.current) {
      waveArm.current.rotation.z = 0.28 + Math.sin(t * 2.1) * 0.09 + audio.mid * 0.12;
      waveArm.current.rotation.x = -0.34 + Math.cos(t * 1.4) * 0.06;
    }

    if (hoodieMat.current) hoodieMat.current.color.lerp(hoodieCol.current, 0.08);
    if (pedestalBaseMat.current) pedestalBaseMat.current.color.lerp(pedestalCol.current, 0.08);

    [chestGlowMat.current, headphoneLeftGlow.current, tabletScreenMat.current, shoeAccentL.current, shoeAccentR.current, pedestalRing1.current, pedestalTopMat.current].forEach((m) => {
      if (!m) return;
      m.color.lerp(primaryCol.current, 0.1);
      m.emissive.lerp(primaryCol.current, 0.1);
    });

    [headphoneRightGlow.current, pedestalRing2.current].forEach((m) => {
      if (!m) return;
      m.color.lerp(secondaryCol.current, 0.1);
      m.emissive.lerp(secondaryCol.current, 0.1);
    });

    if (chestGlowMat.current) chestGlowMat.current.emissiveIntensity = 0.65 + audio.bass * 1.5;
    if (headphoneLeftGlow.current) headphoneLeftGlow.current.emissiveIntensity = 0.95 + audio.bass * 1.9;
    if (headphoneRightGlow.current) headphoneRightGlow.current.emissiveIntensity = 0.9 + audio.mid * 1.8;
    if (tabletScreenMat.current) tabletScreenMat.current.emissiveIntensity = 0.55 + audio.overall * 0.85;
    if (pedestalTopMat.current) pedestalTopMat.current.emissiveIntensity = 0.22 + audio.bass * 0.35;
    if (pedestalRing1.current) pedestalRing1.current.emissiveIntensity = 0.9 + audio.bass * 1.4;
    if (pedestalRing2.current) pedestalRing2.current.emissiveIntensity = 0.72 + audio.high * 1.3;
  });

  return (
    <group ref={root} position={[0, -0.14, 0]} scale={1.04}>
      {/* Two-tier glowing futuristic standing platform — clearly visible in 3/4 view */}
      <group position={[0, -1.86, 0]}>
        {/* Lower bevel base */}
        <mesh receiveShadow position={[0, -0.06, 0]}>
          <cylinderGeometry args={[1.18, 1.3, 0.09, 56]} />
          <meshStandardMaterial ref={pedestalBaseMat} color="#0f172a" roughness={0.34} metalness={0.62} />
        </mesh>
        {/* Upper deck disc */}
        <mesh receiveShadow position={[0, 0.03, 0]}>
          <cylinderGeometry args={[1.02, 1.12, 0.09, 56]} />
          <meshStandardMaterial color="#1e293b" roughness={0.38} metalness={0.48} />
        </mesh>
        {/* Illuminated inner top glass plate */}
        <mesh position={[0, 0.077, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.92, 56]} />
          <meshStandardMaterial
            ref={pedestalTopMat}
            color="#59d9ff"
            emissive="#59d9ff"
            emissiveIntensity={0.28}
            transparent
            opacity={0.32}
            roughness={0.22}
          />
        </mesh>
        {/* Inner glowing deck ring */}
        <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.96, 0.022, 12, 64]} />
          <meshStandardMaterial ref={pedestalRing1} color="#59d9ff" emissive="#59d9ff" emissiveIntensity={1.0} />
        </mesh>
        {/* Outer glowing rim ring */}
        <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.22, 0.016, 12, 64]} />
          <meshStandardMaterial ref={pedestalRing2} color="#73e295" emissive="#73e295" emissiveIntensity={0.8} />
        </mesh>
      </group>

      {/* Pelvis */}
      <mesh castShadow position={[0, -0.56, 0]} scale={[1.12, 0.68, 0.72]}>
        <sphereGeometry args={[0.31, 24, 18]} />
        <meshStandardMaterial color={pants} roughness={0.65} />
      </mesh>

      {/* Left leg */}
      <group position={[-0.19, -0.62, 0]}>
        <mesh castShadow position={[0, -0.26, 0]}>
          <capsuleGeometry args={[0.132, 0.34, 8, 18]} />
          <meshStandardMaterial color={pants} roughness={0.65} />
        </mesh>
        <mesh position={[0, -0.49, 0.02]}>
          <sphereGeometry args={[0.118, 16, 14]} />
          <meshStandardMaterial color={pants} roughness={0.65} />
        </mesh>
        <mesh castShadow position={[0, -0.73, -0.01]}>
          <capsuleGeometry args={[0.108, 0.34, 8, 18]} />
          <meshStandardMaterial color={pants} roughness={0.65} />
        </mesh>
        <mesh position={[0, -0.94, -0.01]}>
          <cylinderGeometry args={[0.102, 0.095, 0.08, 18]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
        <Sneaker position={[0, -1.16, 0]} side={-1} accentMatRef={shoeAccentL} />
      </group>

      {/* Right leg */}
      <group position={[0.19, -0.62, 0]}>
        <mesh castShadow position={[0, -0.26, 0]}>
          <capsuleGeometry args={[0.132, 0.34, 8, 18]} />
          <meshStandardMaterial color={pants} roughness={0.65} />
        </mesh>
        <mesh position={[0, -0.49, 0.02]}>
          <sphereGeometry args={[0.118, 16, 14]} />
          <meshStandardMaterial color={pants} roughness={0.65} />
        </mesh>
        <mesh castShadow position={[0, -0.73, -0.01]}>
          <capsuleGeometry args={[0.108, 0.34, 8, 18]} />
          <meshStandardMaterial color={pants} roughness={0.65} />
        </mesh>
        <mesh position={[0, -0.94, -0.01]}>
          <cylinderGeometry args={[0.102, 0.095, 0.08, 18]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
        <Sneaker position={[0, -1.16, 0]} side={1} accentMatRef={shoeAccentR} />
      </group>

      {/* Upper Body & Head */}
      <group ref={torso}>
        <mesh castShadow geometry={hoodieGeo}>
          <meshStandardMaterial ref={hoodieMat} color="#1e293b" roughness={0.58} metalness={0.06} />
        </mesh>

        {/* Ribbed bottom hoodie hem */}
        <mesh position={[0, -0.55, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.05, 0.69, 1]}>
          <torusGeometry args={[0.32, 0.042, 12, 32]} />
          <meshStandardMaterial color="#0f172a" roughness={0.72} />
        </mesh>

        {/* White crew tee collar */}
        <mesh position={[0, 0.56, 0.08]} rotation={[Math.PI / 2.2, 0, 0]}>
          <torusGeometry args={[0.145, 0.026, 10, 24]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.65} />
        </mesh>

        {/* Folded hood resting behind neck */}
        <mesh castShadow position={[0, 0.49, -0.17]} rotation={[0.55, 0, 0]} scale={[1.25, 0.62, 0.92]}>
          <sphereGeometry args={[0.25, 22, 16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.68} />
        </mesh>

        {/* Hoodie drawstrings & glowing aglets */}
        <mesh position={[-0.075, 0.34, 0.338]} rotation={[0.1, 0, -0.06]}>
          <cylinderGeometry args={[0.011, 0.011, 0.28, 8]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
        </mesh>
        <mesh position={[0.075, 0.34, 0.338]} rotation={[0.1, 0, 0.06]}>
          <cylinderGeometry args={[0.011, 0.011, 0.28, 8]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
        </mesh>
        <mesh position={[-0.082, 0.195, 0.324]}>
          <cylinderGeometry args={[0.014, 0.014, 0.036, 8]} />
          <meshStandardMaterial color="#59d9ff" emissive="#59d9ff" emissiveIntensity={0.9} />
        </mesh>
        <mesh position={[0.082, 0.195, 0.324]}>
          <cylinderGeometry args={[0.014, 0.014, 0.036, 8]} />
          <meshStandardMaterial color="#59d9ff" emissive="#59d9ff" emissiveIntensity={0.9} />
        </mesh>

        {/* Rounded kangaroo pocket seam */}
        <mesh position={[0, -0.24, 0.228]} scale={[1.18, 0.65, 0.28]}>
          <sphereGeometry args={[0.21, 20, 14]} />
          <meshStandardMaterial color="#0f172a" roughness={0.72} />
        </mesh>

        {/* Glowing diamond chest badge */}
        <mesh position={[0.19, 0.23, 0.312]} rotation={[0, 0.28, Math.PI / 4]}>
          <boxGeometry args={[0.082, 0.082, 0.016]} />
          <meshStandardMaterial ref={chestGlowMat} color="#59d9ff" emissive="#59d9ff" emissiveIntensity={0.8} />
        </mesh>

        {/* Viewer's Left Arm (holding sleek glowing dev tablet) */}
        <group position={[-0.48, 0.35, 0.02]} rotation={[-0.18, 0.22, -0.28]}>
          <mesh castShadow>
            <sphereGeometry args={[0.14, 18, 16]} />
            <meshStandardMaterial color="#1e293b" roughness={0.58} />
          </mesh>
          <mesh castShadow position={[0, -0.2, 0]}>
            <capsuleGeometry args={[0.112, 0.28, 8, 16]} />
            <meshStandardMaterial color="#1e293b" roughness={0.58} />
          </mesh>
          <group position={[0, -0.39, 0.02]} rotation={[-1.08, 0.32, 0.35]}>
            <mesh castShadow position={[0, -0.17, 0]}>
              <capsuleGeometry args={[0.098, 0.26, 8, 16]} />
              <meshStandardMaterial color="#1e293b" roughness={0.58} />
            </mesh>
            <mesh position={[0, -0.32, 0]}>
              <cylinderGeometry args={[0.092, 0.084, 0.06, 16]} />
              <meshStandardMaterial color="#0f172a" roughness={0.72} />
            </mesh>
            <group position={[0, -0.41, 0]}>
              <Hand side={-1} skin={skin} />
              <FloatingTablet screenMatRef={tabletScreenMat} />
            </group>
          </group>
        </group>

        {/* Viewer's Right Arm (friendly idle gesture) */}
        <group ref={waveArm} position={[0.48, 0.35, 0.02]} rotation={[-0.34, -0.15, 0.28]}>
          <mesh castShadow>
            <sphereGeometry args={[0.14, 18, 16]} />
            <meshStandardMaterial color="#1e293b" roughness={0.58} />
          </mesh>
          <mesh castShadow position={[0, -0.2, 0]}>
            <capsuleGeometry args={[0.112, 0.28, 8, 16]} />
            <meshStandardMaterial color="#1e293b" roughness={0.58} />
          </mesh>
          <group position={[0, -0.39, 0.02]} rotation={[-0.78, -0.25, -0.18]}>
            <mesh castShadow position={[0, -0.17, 0]}>
              <capsuleGeometry args={[0.098, 0.26, 8, 16]} />
              <meshStandardMaterial color="#1e293b" roughness={0.58} />
            </mesh>
            <mesh position={[0, -0.32, 0]}>
              <cylinderGeometry args={[0.092, 0.084, 0.06, 16]} />
              <meshStandardMaterial color="#0f172a" roughness={0.72} />
            </mesh>
            <group position={[0, -0.41, 0]} rotation={[0.15, -0.3, -0.1]}>
              <Hand side={1} skin={skin} />
            </group>
          </group>
        </group>

        {/* Neck */}
        <mesh castShadow position={[0, 0.65, 0]}>
          <cylinderGeometry args={[0.115, 0.135, 0.22, 24]} />
          <meshStandardMaterial color={skinShadow} roughness={0.58} />
        </mesh>

        {/* Humanoid Head with Messy Hair, Glasses & Over-Ear Headphones */}
        <group ref={head} position={[0, 0.99, 0.02]}>
          {/* Face / cranium */}
          <mesh castShadow scale={[0.94, 1.03, 0.96]}>
            <sphereGeometry args={[0.37, 36, 36]} />
            <meshStandardMaterial color={skin} roughness={0.56} />
          </mesh>

          {/* Ears */}
          <mesh castShadow position={[-0.34, 0.0, -0.015]} scale={[0.45, 0.85, 0.65]}>
            <sphereGeometry args={[0.105, 16, 14]} />
            <meshStandardMaterial color={skinShadow} roughness={0.58} />
          </mesh>
          <mesh castShadow position={[0.34, 0.0, -0.015]} scale={[0.45, 0.85, 0.65]}>
            <sphereGeometry args={[0.105, 16, 14]} />
            <meshStandardMaterial color={skinShadow} roughness={0.58} />
          </mesh>

          {/* Nose */}
          <mesh position={[0, -0.028, 0.365]} scale={[0.85, 0.9, 1.15]}>
            <sphereGeometry args={[0.04, 16, 14]} />
            <meshStandardMaterial color={skinShadow} roughness={0.56} />
          </mesh>

          {/* Expressive layered eyes with natural blink */}
          <group position={[0, 0.048, 0.326]}>
            <group ref={eyeLeft} position={[-0.125, 0, 0]}>
              <mesh scale={[1.06, 0.96, 0.58]}>
                <sphereGeometry args={[0.052, 18, 16]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.22} />
              </mesh>
            </group>
            <group ref={eyeRight} position={[0.125, 0, 0]}>
              <mesh scale={[1.06, 0.96, 0.58]}>
                <sphereGeometry args={[0.052, 18, 16]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.22} />
              </mesh>
            </group>
            <group ref={irisGroup}>
              <mesh position={[-0.125, 0, 0.029]} scale={[1, 1, 0.55]}>
                <sphereGeometry args={[0.029, 14, 14]} />
                <meshStandardMaterial color="#2b1b12" roughness={0.18} />
              </mesh>
              <mesh position={[-0.114, 0.012, 0.046]}>
                <sphereGeometry args={[0.0085, 10, 10]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              <mesh position={[0.125, 0, 0.029]} scale={[1, 1, 0.55]}>
                <sphereGeometry args={[0.029, 14, 14]} />
                <meshStandardMaterial color="#2b1b12" roughness={0.18} />
              </mesh>
              <mesh position={[0.136, 0.012, 0.046]}>
                <sphereGeometry args={[0.0085, 10, 10]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          </group>

          {/* Stylish minimalist glasses */}
          <StylishGlasses />

          {/* Friendly eyebrows sitting cleanly above glasses */}
          <mesh position={[-0.125, 0.145, 0.318]} rotation={[0.08, 0.16, Math.PI / 2 - 0.12]}>
            <capsuleGeometry args={[0.015, 0.088, 6, 10]} />
            <meshStandardMaterial color={hair} roughness={0.7} />
          </mesh>
          <mesh position={[0.125, 0.145, 0.318]} rotation={[0.08, -0.16, Math.PI / 2 + 0.12]}>
            <capsuleGeometry args={[0.015, 0.088, 6, 10]} />
            <meshStandardMaterial color={hair} roughness={0.7} />
          </mesh>

          {/* Confident warm smile */}
          <mesh position={[0, -0.115, 0.342]} rotation={[0.16, 0, Math.PI * 1.1]}>
            <torusGeometry args={[0.068, 0.013, 10, 24, Math.PI * 0.8]} />
            <meshStandardMaterial color="#6e3628" roughness={0.55} />
          </mesh>

          {/* Subtle warm cheek blush */}
          <mesh position={[-0.19, -0.052, 0.294]} scale={[1.1, 0.65, 0.3]}>
            <sphereGeometry args={[0.048, 12, 10]} />
            <meshBasicMaterial color="#e07a5f" transparent opacity={0.16} />
          </mesh>
          <mesh position={[0.19, -0.052, 0.294]} scale={[1.1, 0.65, 0.3]}>
            <sphereGeometry args={[0.048, 12, 10]} />
            <meshBasicMaterial color="#e07a5f" transparent opacity={0.16} />
          </mesh>

          {/* Textured messy hairstyle */}
          <MessyHair />

          {/* Studio over-ear headphones worn over messy hair & ears */}
          <OverEarHeadphones
            leftGlowRef={headphoneLeftGlow}
            rightGlowRef={headphoneRightGlow}
          />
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
    <div className="hero-avatar" aria-label="3D Humanoid Avatar of Yadnyesh Patil">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.72, 7.15], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <CameraLookRig />
        <hemisphereLight args={['#f0f9ff', '#334155', 1.05]} />
        <ambientLight intensity={0.52} />
        <directionalLight position={[3.5, 5.4, 4.4]} intensity={1.42} />
        <pointLight position={[-2.6, 1.8, 2.8]} color="#59d9ff" intensity={1.75} />
        <pointLight position={[2.8, 0.9, 1.8]} color="#73e295" intensity={0.95} />
        <YadnyeshCharacter pointer={pointer} themeRef={themeRef} />
        <HologramChip position={[-1.28, 0.72, -0.36]} rotation={[0.04, 0.44, 0.06]} variant="primary" bandIndex={2} themeRef={themeRef} />
        <HologramChip position={[1.28, 0.24, -0.34]} rotation={[0.03, -0.44, -0.05]} variant="secondary" bandIndex={7} themeRef={themeRef} />
        <Sparkles count={28} scale={[3.4, 3.0, 1.6]} size={2.1} speed={0.26} color="#0284c7" opacity={0.44} />
        <ContactShadows frames={1} resolution={256} position={[0, -2.18, 0]} opacity={0.34} scale={4.8} blur={2.4} far={2.8} />
      </Canvas>
    </div>
  );
}
