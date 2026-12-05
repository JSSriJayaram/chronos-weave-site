import { memo, useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import type { Probe } from "./Inspector";
import { architectures, type Architecture, type Part } from "@/data/architectures";
import { accents, networks, projects } from "@/data/portfolio";

// The projects as 3D models. They open as a grid, then spin into a spiral that
// scrolling turns; clicking one brings it forward as a full architecture.

const BG = "#05060a";
const MAX_PACKETS = 200;
const TRAIL = 3;
const COUNT = architectures.length;
const GRID_SCALE = 0.74;

// Three across on wide screens, two across on phones (the ninth sits centred).
const gridPlace = (i: number, narrow: boolean, out: THREE.Vector3) =>
  narrow
    ? out.set(i === 8 ? 0 : ((i % 2) - 0.5) * 20, (2 - Math.floor(i / 2)) * 11, 0)
    : out.set(((i % 3) - 1) * 27, (1 - Math.floor(i / 3)) * 11.8, 0);

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const overshoot = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

// How wide and tall a model is, so every shape can be framed properly.
const boundsOf = ({ parts, labels }: Architecture) => {
  const xs = [...parts.map((p) => p.at[0]), ...labels.map((l) => l[0])];
  const ys = [...parts.map((p) => p.at[1]), ...labels.map((l) => l[1])];
  const minY = Math.min(...ys) - 1;
  const maxY = Math.max(...ys) + 1;
  return {
    halfWidth: Math.max(...xs.map(Math.abs)) + 1.8,
    height: maxY - minY,
    centreY: (minY + maxY) / 2,
  };
};
const BOUNDS = architectures.map(boundsOf);

// In the grid and spiral every model is shrunk to the same footprint.
const FIT = BOUNDS.map((b) => Math.min(1, 12.5 / b.halfWidth, 13 / b.height));

let softDot: THREE.Texture | null = null;
function glowTexture() {
  if (softDot) return softDot;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255,255,255,0.9)");
  gradient.addColorStop(0.35, "rgba(255,255,255,0.25)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  softDot = new THREE.CanvasTexture(canvas);
  return softDot;
}

function curveFor(a: Part, b: Part, skip: boolean) {
  const start = new THREE.Vector3(...a.at);
  const end = new THREE.Vector3(...b.at);
  const dx = (end.x - start.x) * 0.5;
  const lift = skip ? 1 : 0;
  return new THREE.CubicBezierCurve3(
    start,
    new THREE.Vector3(start.x + dx, start.y + lift, start.z),
    new THREE.Vector3(end.x - dx, end.y + lift, end.z),
    end,
  );
}

interface Shared {
  position: MutableRefObject<number>; // where the spiral has been scrolled to
  spiral: boolean;
  narrow: boolean;
  animate: boolean;
}

interface ModelProps extends Shared {
  index: number;
  focus: number | null;
  activeLayer: number | null;
  onSelect: (index: number) => void;
  onHover: (probe: Probe | null) => void;
  onPin: (probe: Probe) => void;
}

const Model = (props: ModelProps) => {
  const { index, focus, narrow, animate, spiral, position, activeLayer } = props;
  const { onSelect, onHover, onPin } = props;
  const architecture = architectures[index];
  const { parts, links, labels, waves } = architecture;
  const steps = networks[index].layers.length;
  const crowded = steps > 8;
  const color = useMemo(() => new THREE.Color(accents[index]), [index]);
  const focused = focus === index;
  const [hot, setHot] = useState<number | null>(null);
  const [over, setOver] = useState(false);

  const root = useRef<THREE.Group>(null);
  const meshes = useRef<(THREE.Group | null)[]>([]);
  const packets = useRef<THREE.BufferGeometry>(null);
  const born = useRef<number | null>(null);
  const halo = useRef<THREE.PointsMaterial>(null);
  const morph = useRef(0); // 0: grid, 1: spiral
  const spiralSince = useRef<number | null>(null);
  const opened = useRef(0); // 0: overview, 1: opened
  const near = useRef(true);

  const geometry = useMemo(() => {
    const curves = links.map((l) => ({
      ...l,
      curve: curveFor(parts[l.from], parts[l.to], !!l.skip),
    }));
    const lines: number[] = [];
    curves.forEach(({ curve }) => {
      const points = curve.getPoints(18);
      for (let i = 0; i < points.length - 1; i++) {
        lines.push(...points[i].toArray(), ...points[i + 1].toArray());
      }
    });
    const every = Math.max(1, Math.ceil(curves.length / (MAX_PACKETS / TRAIL)));
    return {
      curves,
      lines: new Float32Array(lines),
      flowing: curves.filter((_, i) => i % every === 0),
      edges: parts.map((p) =>
        p.shape === "box" ? new THREE.EdgesGeometry(new THREE.BoxGeometry(...p.size)) : null,
      ),
    };
  }, [parts, links]);

  const hotLines = useMemo(() => {
    if (hot === null) return null;
    const out: number[] = [];
    geometry.curves
      .filter((c) => c.from === hot || c.to === hot)
      .forEach(({ curve }) => {
        const points = curve.getPoints(18);
        for (let i = 0; i < points.length - 1; i++) {
          out.push(...points[i].toArray(), ...points[i + 1].toArray());
        }
      });
    return new Float32Array(out);
  }, [hot, geometry]);

  const haloPositions = useMemo(
    () => new Float32Array(parts.flatMap((p) => p.at)),
    [parts],
  );
  const packetPositions = useMemo(() => new Float32Array(MAX_PACKETS * 3), []);
  const signals = useMemo(
    () =>
      (waves ?? []).map(() => {
        const buffer = new THREE.BufferGeometry();
        buffer.setAttribute("position", new THREE.BufferAttribute(new Float32Array(60 * 3), 3));
        const line = new THREE.Line(buffer, new THREE.LineBasicMaterial({ color }));
        line.frustumCulled = false;
        return line;
      }),
    [waves, color],
  );
  const scratch = useMemo(
    () => ({ point: new THREE.Vector3(), from: new THREE.Vector3(), to: new THREE.Vector3() }),
    [],
  );

  useEffect(() => {
    born.current = null;
    setHot(null);
    setOver(false);
  }, [focus]);

  useFrame(({ clock }, delta) => {
    if (!root.current || !packets.current) return;
    const t = clock.elapsedTime;
    const step = Math.min(delta, 0.05);

    // Assemble piece by piece. Pausing the canvas restarts its clock, hence the check.
    const delay = focus === null ? index * 0.06 : 0.1;
    if (born.current === null) born.current = t + delay;
    else if (born.current > t + delay + 0.05) born.current = t - 3;
    const age = animate ? t - born.current : 99;
    const wave = (t * (crowded ? 2 : 1.1) + index * 0.8) % (steps + 1);

    // ---- where this model sits ----
    if (!spiral) spiralSince.current = null;
    else if (spiralSince.current === null || spiralSince.current > t) spiralSince.current = t;
    const started = spiral && t - spiralSince.current! > index * 0.07;
    morph.current = clamp01(morph.current + (started ? step : -step) / 1.3);
    opened.current = clamp01(opened.current + (focused ? step : -step) / 0.8);
    const m = inOut(morph.current);
    const f = inOut(opened.current);

    // Grid pose.
    const { from, to } = scratch;
    gridPlace(index, narrow, from);
    // Spiral pose: the current project in front, the rest winding away.
    const d = index - position.current;
    const angle = d * 0.78;
    to.set(Math.sin(angle) * 20, -d * 10.5, Math.cos(angle) * 20 - 20);

    const group = root.current;
    group.position.lerpVectors(from, to, m);
    group.position.y += animate ? Math.sin(t * 0.7 + index) * 0.25 : 0;
    if (over) group.position.y += 0.4;
    const front = clamp01(1 - Math.abs(d));
    const overview = FIT[index] * THREE.MathUtils.lerp(GRID_SCALE, 0.55 + front * 0.45, m);
    group.scale.setScalar(THREE.MathUtils.lerp(overview, 1, f) * (over ? 1.06 : 1));

    // Each model tumbles through a full turn while it flies into the spiral.
    const tumble = Math.sin(Math.PI * morph.current);
    const sway = animate ? Math.sin(t * 0.4 + index * 1.3) * 0.12 : 0;
    const turn = THREE.MathUtils.lerp(0.28 + sway, angle * 0.55 + sway * 0.5, m) + m * Math.PI * 2;
    group.rotation.set(
      tumble * (index % 2 ? 0.9 : -0.9) * (1 - f),
      f === 1 ? 0 : (turn - m * Math.PI * 2 * f) * (1 - f),
      tumble * (index % 3 === 0 ? 0.5 : -0.35) * (1 - f),
    );
    group.position.multiplyScalar(1 - f);

    near.current = !spiral || Math.abs(d) < 2.6;
    group.visible = focus === null ? !spiral || Math.abs(d) < 3.4 : focused;
      if (!group.visible) return;
    if (halo.current) halo.current.opacity = 0.32 * clamp01(age / 1.2);

    parts.forEach((part, i) => {
      const group = meshes.current[i];
      if (!group) return;
      const grown = clamp01((age - part.step * (crowded ? 0.07 : 0.16) - (i % 6) * 0.025) / 0.7);
      const selected = focused && activeLayer === part.step;
      const idle = animate ? Math.exp(-((part.step - wave) ** 2) * 3) : 0.2;
      const heat = over || selected ? 1 : focused && activeLayer !== null ? idle * 0.2 : idle;
      const scale = overshoot(grown) * (1 + heat * 0.12 + (hot === i ? 0.3 : 0));
      group.scale.setScalar(Math.max(0.001, scale));
      group.position.z = part.at[2] + (1 - grown) * 14;
      if (part.shape === "gem") group.rotation.y = t * 0.8;
      const material = (group.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial;
      material.emissiveIntensity = 0.34 + heat * 1.1 + (hot === i ? 1.2 : 0);
    });

    const flow = clamp01((age - 0.7) / 0.5);
    let n = 0;
    geometry.flowing.forEach(({ curve }, i) => {
      for (let k = 0; k < TRAIL && n < MAX_PACKETS; k++, n++) {
        const u = (t * 0.55 + i * 0.137 - k * 0.028 + 10) % 1;
        curve.getPoint(u, scratch.point).toArray(packetPositions, n * 3);
      }
    });
    packets.current.setDrawRange(0, animate ? Math.floor(n * flow) : 0);
    packets.current.attributes.position.needsUpdate = true;

    waves?.forEach(([end, y], w) => {
      const attribute = signals[w].geometry.attributes.position;
      for (let i = 0; i < 60; i++) {
        const x = end - 2.6 + (i / 59) * 2.6;
        const spike = (i + Math.floor(t * 20) + w * 31) % 90 > 74 ? 2.4 : 1;
        attribute.setXYZ(i, x, y + Math.sin(i * 0.55 + t * 7 + w * 2) * 0.28 * spike, 0);
      }
      attribute.needsUpdate = true;
    });
  });

  const probeAt = (i: number, x: number, y: number): Probe => ({
    project: index,
    layer: parts[i].step,
    node: 0,
    x,
    y,
  });

  return (
    <group ref={root}>
      {parts.map((part, i) => (
        <group
          key={i}
          ref={(el) => (meshes.current[i] = el)}
          position={part.at}
          scale={0.001}
          onPointerOver={
            focused
              ? (e) => {
                  e.stopPropagation();
                  setHot(i);
                  onHover(probeAt(i, e.nativeEvent.clientX, e.nativeEvent.clientY));
                  document.body.style.cursor = "pointer";
                }
              : undefined
          }
          onPointerOut={
            focused
              ? () => {
                  setHot(null);
                  onHover(null);
                  document.body.style.cursor = "";
                }
              : undefined
          }
          onClick={
            focused
              ? (e) => {
                  e.stopPropagation();
                  setHot(i);
                  onPin(probeAt(i, e.nativeEvent.clientX, e.nativeEvent.clientY));
                }
              : undefined
          }
        >
          <mesh>
            {part.shape === "box" ? (
              <boxGeometry args={part.size} />
            ) : part.shape === "gem" ? (
              <octahedronGeometry args={[part.size[0]]} />
            ) : (
              <sphereGeometry args={[part.size[0], 16, 12]} />
            )}
            <meshStandardMaterial
              color="#0e1220"
              emissive={color}
              roughness={0.25}
              metalness={0.6}
              transparent={part.shape === "box"}
              opacity={part.shape === "box" ? 0.55 : 1}
            />
          </mesh>
          {geometry.edges[i] && (
            <lineSegments geometry={geometry.edges[i]!} raycast={() => null}>
              <lineBasicMaterial color={color} />
            </lineSegments>
          )}
          {focused && part.shape !== "box" && (
            <mesh raycast={() => null}>
              <torusGeometry args={[part.size[0] * 1.45, 0.018, 4, 32]} />
              <meshBasicMaterial color={color} transparent opacity={0.55} />
            </mesh>
          )}
        </group>
      ))}

      <points raycast={() => null}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" array={haloPositions} count={parts.length} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial ref={halo} map={glowTexture()} color={color} size={3} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>

      <lineSegments raycast={() => null}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" array={geometry.lines} count={geometry.lines.length / 3} itemSize={3} />
        </bufferGeometry>
        <lineBasicMaterial color={color} transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} />
      </lineSegments>

      {hotLines && (
        <lineSegments key={hot} raycast={() => null}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" array={hotLines} count={hotLines.length / 3} itemSize={3} />
          </bufferGeometry>
          <lineBasicMaterial color="#ffffff" />
        </lineSegments>
      )}

      <points frustumCulled={false} raycast={() => null}>
        <bufferGeometry ref={packets}>
          <bufferAttribute attach="attributes-position" array={packetPositions} count={MAX_PACKETS} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial color="#ffffff" size={0.16} transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>

      {signals.map((line, w) => (
        <primitive key={w} object={line} />
      ))}

      {focused &&
        !narrow &&
        labels.map(([x, y], s) => (
          <Html key={s} position={[x, y, 0]} center zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
            <div
              className={`stage-label ${activeLayer === s ? "is-active" : ""}`}
              style={{ animationDelay: `${0.4 + s * (crowded ? 0.07 : 0.16)}s` }}
            >
              <span style={{ color: accents[index] }}>{String(s + 1).padStart(2, "0")}</span>
              {networks[index].layers[s][0]}
            </div>
          </Html>
        ))}

      {focus === null && (
        <>
          <mesh
            position={[0, BOUNDS[index].centreY, 0]}
            onClick={(e) => {
              if (e.delta > 6 || !near.current) return;
              e.stopPropagation();
              document.body.style.cursor = "";
              onSelect(index);
            }}
            onPointerOver={(e) => {
              if (!near.current) return;
              e.stopPropagation();
              setOver(true);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setOver(false);
              document.body.style.cursor = "";
            }}
          >
            <boxGeometry args={[BOUNDS[index].halfWidth * 2, BOUNDS[index].height, 2]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
          {!spiral && (
            // Same distance under every model, whatever its own size.
            <Html position={[0, -4.8 / (FIT[index] * GRID_SCALE), 0]} center zIndexRange={[10, 0]}>
              <button
                className={`network-label ${over ? "is-over" : ""}`}
                style={{ animationDelay: `${0.2 + index * 0.05}s` }}
                onClick={() => onSelect(index)}
              >
                <strong>{projects[index].title}</strong>
                <span style={{ color: accents[index] }}>
                  {index === 0 ? "★ Main research" : projects[index].tag}
                </span>
              </button>
            </Html>
          )}
        </>
      )}
    </group>
  );
};

type RigProps = Omit<Shared, "position"> & { focus: number | null };

const Rig = ({ focus, spiral, narrow, animate }: RigProps) => {
  const { camera, size, scene } = useThree();
  const look = useRef(new THREE.Vector3());
  const offset = useRef({ x: 0, y: 0 });
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = e.clientX / window.innerWidth - 0.5;
      pointer.current.y = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const goal = useMemo(() => {
    const aspect = size.width / size.height;
    const tan = Math.tan(THREE.MathUtils.degToRad(25));
    if (focus !== null) {
      const { halfWidth, height, centreY } = BOUNDS[focus];
      // Fit inside the space between the header and the text panel.
      const free = narrow ? 0.36 : 0.52;
      const distance = Math.max(halfWidth / (tan * aspect * 0.94), height / (2 * tan * free), 19);
      return { distance, y: centreY, shiftX: 0, shiftY: narrow ? 0.2 : 0.11, lean: 1 };
    }
    if (spiral) {
      const distance = narrow ? 13 / (tan * aspect) : Math.max(31, 14 / (tan * aspect * 0.6));
      return { distance, y: 0, shiftX: narrow ? 0 : -0.18, shiftY: narrow ? 0.16 : 0.01, lean: 0 };
    }
    const half = narrow ? 21 : 40;
    const distance = Math.max(half / (tan * aspect), narrow ? 112 : 68);
    return { distance, y: 0, shiftX: 0, shiftY: 0.07, lean: 0 };
  }, [focus, spiral, size, narrow]);

  const wanted = useMemo(() => new THREE.Vector3(), []);
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const ease = animate ? 1 - Math.exp(-Math.min(delta, 0.05) * 3.4) : 1;
    const reach = animate ? (focus !== null ? 4 : spiral ? 3 : 9) : 0;
    wanted.set(
      pointer.current.x * reach,
      goal.y - pointer.current.y * reach * 0.6 + goal.lean * 1.5,
      goal.distance,
    );
    camera.position.lerp(wanted, ease);
    look.current.lerp(target.set(0, goal.y, 0), ease);
    camera.lookAt(look.current);

    // Shift the picture to leave room for the text.
    offset.current.x += (goal.shiftX - offset.current.x) * ease;
    offset.current.y += (goal.shiftY - offset.current.y) * ease;
    (camera as THREE.PerspectiveCamera).setViewOffset(
      size.width,
      size.height,
      size.width * offset.current.x,
      size.height * offset.current.y,
      size.width,
      size.height,
    );

    // Fog gives the spiral its depth; elsewhere it is pushed out of the way.
    const fog = scene.fog as THREE.Fog;
    const deep = focus === null && spiral;
    fog.near += ((deep ? goal.distance + 2 : 400) - fog.near) * ease;
    fog.far += ((deep ? goal.distance + 32 : 600) - fog.far) * ease;
  });
  return null;
};

// Follows the scroll position smoothly, once per frame for every model.
const Follow = ({
  scroll,
  position,
}: {
  scroll: MutableRefObject<number>;
  position: MutableRefObject<number>;
}) => {
  useFrame((_, delta) => {
    position.current +=
      (scroll.current - position.current) * (1 - Math.exp(-Math.min(delta, 0.05) * 6));
  });
  return null;
};

// Slowly drifting specks give the space some depth.
const Dust = ({ animate }: { animate: boolean }) => {
  const points = useRef<THREE.Points>(null);
  const positions = useMemo(
    () =>
      new Float32Array(
        Array.from({ length: 700 }, () => [
          (Math.random() - 0.5) * 220,
          (Math.random() - 0.5) * 140,
          -25 - Math.random() * 80,
        ]).flat(),
      ),
    [],
  );
  useFrame(({ clock }) => {
    if (animate && points.current) {
      points.current.rotation.z = clock.elapsedTime * 0.006;
      points.current.position.y = Math.sin(clock.elapsedTime * 0.1) * 3;
    }
  });
  return (
    <points ref={points} raycast={() => null}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" array={positions} count={700} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#7f8bb0" size={0.2} transparent opacity={0.55} fog={false} />
    </points>
  );
};

interface UniverseProps {
  focus: number | null;
  activeLayer: number | null;
  spiral: boolean;
  scroll: MutableRefObject<number>;
  onSelect: (index: number) => void;
  onHover: (probe: Probe | null) => void;
  onPin: (probe: Probe) => void;
  onMiss: () => void;
  active: boolean;
}

type SceneProps = Omit<UniverseProps, "onMiss" | "active">;

const Scene = ({ focus, activeLayer, spiral, scroll, ...rest }: SceneProps) => {
  const narrow = useThree((state) => state.size.width < 768);
  const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const position = useRef(0);
  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 400, 600]} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[8, 12, 14]} intensity={1.8} />
      <Follow scroll={scroll} position={position} />
      <Dust animate={animate} />
      {Array.from({ length: COUNT }, (_, i) => (
        <Model
          key={i}
          index={i}
          focus={focus}
          narrow={narrow}
          animate={animate}
          spiral={spiral}
          position={position}
          activeLayer={focus === i ? activeLayer : null}
          {...rest}
        />
      ))}
      <Rig focus={focus} spiral={spiral} narrow={narrow} animate={animate} />
    </>
  );
};

const Universe = ({ onMiss, active, ...scene }: UniverseProps) => (
  <Canvas
    camera={{ position: [0, 20, 160], fov: 50, far: 700 }}
    dpr={[1, 1.25]}
    gl={{ powerPreference: "high-performance" }}
    frameloop={active ? "always" : "never"}
    onPointerMissed={onMiss}
    style={{ touchAction: "pan-y" }}
  >
    <Scene {...scene} />
  </Canvas>
);

// Memoised so page scrolling and hovering do not rebuild the 3D scene.
export default memo(Universe);
