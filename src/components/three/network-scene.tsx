import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const VIOLET = "#8b7bff";
const CYAN = "#6fe3ff";

/** Builds node positions on a sphere plus line segments between near neighbours. */
function buildNetwork(count: number, radius: number) {
  const nodes: THREE.Vector3[] = [];
  // Fibonacci sphere gives evenly spaced, deterministic nodes.
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    nodes.push(
      new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).multiplyScalar(radius),
    );
  }
  const linePositions: number[] = [];
  const maxDist = radius * 0.55;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodes[i].distanceTo(nodes[j]) < maxDist) {
        linePositions.push(...nodes[i].toArray(), ...nodes[j].toArray());
      }
    }
  }
  const pointPositions = new Float32Array(nodes.flatMap((n) => n.toArray()));
  return { pointPositions, linePositions: new Float32Array(linePositions) };
}

function buildDust(count: number) {
  const arr = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    // Deterministic pseudo-random spread keeps renders stable.
    const a = Math.sin(i * 12.9898) * 43758.5453;
    const b = Math.sin(i * 78.233) * 12345.6789;
    const c = Math.sin(i * 39.425) * 24634.6345;
    arr[i * 3] = ((a - Math.floor(a)) - 0.5) * 16;
    arr[i * 3 + 1] = ((b - Math.floor(b)) - 0.5) * 10;
    arr[i * 3 + 2] = ((c - Math.floor(c)) - 0.5) * 10 - 2;
  }
  return arr;
}

function NetworkCore() {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const { pointPositions, linePositions } = useMemo(() => buildNetwork(110, 1.9), []);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    g.rotation.y += delta * 0.12;
    // Ease toward the pointer for a tactile parallax tilt.
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, state.pointer.y * 0.45, 0.05);
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, -state.pointer.x * 0.25, 0.05);
    g.position.x = THREE.MathUtils.lerp(g.position.x, state.pointer.x * 0.3, 0.04);
    const t = state.clock.elapsedTime;
    if (inner.current) {
      inner.current.rotation.x = t * 0.3;
      inner.current.rotation.y = -t * 0.2;
      const s = 1 + Math.sin(t * 1.6) * 0.04;
      inner.current.scale.setScalar(s);
    }
    if (ringA.current) ringA.current.rotation.z = t * 0.25;
    if (ringB.current) ringB.current.rotation.z = -t * 0.18;
  });

  return (
    <group ref={group}>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[linePositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={VIOLET} transparent opacity={0.28} />
      </lineSegments>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[pointPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#ffffff" size={0.055} sizeAttenuation transparent opacity={0.95} />
      </points>

      <mesh ref={inner}>
        <icosahedronGeometry args={[0.75, 1]} />
        <meshStandardMaterial
          color={VIOLET}
          emissive={VIOLET}
          emissiveIntensity={0.6}
          wireframe
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.42, 32, 32]} />
        <meshStandardMaterial color="#1b1340" emissive={VIOLET} emissiveIntensity={1.4} />
      </mesh>

      <mesh ref={ringA} rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[2.55, 0.006, 8, 160]} />
        <meshBasicMaterial color={CYAN} transparent opacity={0.55} />
      </mesh>
      <mesh ref={ringB} rotation={[Math.PI / 1.7, 0.5, 0]}>
        <torusGeometry args={[2.9, 0.004, 8, 160]} />
        <meshBasicMaterial color={VIOLET} transparent opacity={0.45} />
      </mesh>
    </group>
  );
}

function Dust() {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => buildDust(500), []);
  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y -= delta * 0.015;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.15;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color={CYAN} size={0.018} sizeAttenuation transparent opacity={0.5} />
    </points>
  );
}

export default function NetworkScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 6.2], fov: 45 }}
      dpr={[1, 1.25]}
      gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
      // Let the window drive the pointer so the core reacts anywhere on the hero.
      eventSource={typeof document !== "undefined" ? document.body : undefined}
      eventPrefix="client"
    >
      <ambientLight intensity={0.4} />
      <pointLight position={[3, 3, 4]} intensity={30} color={VIOLET} />
      <pointLight position={[-4, -2, 2]} intensity={14} color={CYAN} />
      <NetworkCore />
      <Dust />
    </Canvas>
  );
}
