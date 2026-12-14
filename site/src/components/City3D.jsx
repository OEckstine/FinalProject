import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { frameValues, hash, FRAME_COLS, FRAME_ROWS } from "../lib/pixels";

/* one block per household as a grey architectural model of the city. the blocks light up as the video reaches them. the video itself floats over the city,
  moving to wherever it's spreading that hour.
  Props: spread (spread.json), hour (0 to 215, from scroll)
*/

const UNREACHED = new THREE.Color("#222222");
const REACHED = new THREE.Color("#8F8B84");
const SHARED = new THREE.Color("#F2F2EE");
const TARGET = new THREE.Color("#EBFF3B");

function Households({ spread, hour }) {
  const ref = useRef();
  const { invalidate } = useThree();
  const [gridW, gridH] = spread.grid;
  const homes = spread.households;

  const geometry = useMemo(
    () => new THREE.BoxGeometry(0.86, 1, 0.86).translate(0, 0.5, 0),
    [],
  );
  // where each homes color is now and where its heading
  const current = useMemo(() => homes.map(() => UNREACHED.clone()), [homes]);
  const goal = useMemo(() => homes.map(() => UNREACHED.clone()), [homes]);

  // place every block once
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    homes.forEach(([x, y], i) => {
      const h = 0.4 + Math.pow(hash(x, y, 5), 2) * 2.6;
      m.makeScale(1, h, 1);
      m.setPosition(x - gridW / 2, 0, y - gridH / 2);
      ref.current.setMatrixAt(i, m);
      ref.current.setColorAt(i, UNREACHED);
    });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.instanceColor.needsUpdate = true;
  }, [homes, gridW, gridH]);

  // when the hour changes set new goal colors (no drawing yet)
  useEffect(() => {
    homes.forEach(([, , , firstSeen, , sharedHour, targeted], i) => {
      let color = UNREACHED;
      if (firstSeen >= 0 && firstSeen <= hour) {
        color =
          targeted && hour < 8
            ? TARGET
            : sharedHour >= 0 && sharedHour <= hour
              ? SHARED
              : REACHED;
      }
      goal[i].copy(color);
    });
    invalidate();
  }, [homes, hour, goal, invalidate]);

  // each frame move every color a step toward its goal
  useFrame(() => {
    let moving = false;
    for (let i = 0; i < current.length; i++) {
      const c = current[i],
        g = goal[i];
      if (
        Math.abs(c.r - g.r) + Math.abs(c.g - g.g) + Math.abs(c.b - g.b) >
        0.004
      ) {
        c.lerp(g, 0.18);
        ref.current.setColorAt(i, c);
        moving = true;
      }
    }
    if (moving) {
      ref.current.instanceColor.needsUpdate = true;
      invalidate(); // keep drawing until every color has arrived
    }
  });

  return (
    <instancedMesh ref={ref} args={[geometry, undefined, homes.length]}>
      <meshLambertMaterial />
    </instancedMesh>
  );
}

// the video as a floating pixel image gliding to where it's spreading
function VideoSlab({ spread, hour }) {
  const ref = useRef();
  const { camera, invalidate } = useThree();
  const [gridW, gridH] = spread.grid;

  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = FRAME_COLS;
    c.height = FRAME_ROWS;
    const ctx = c.getContext("2d");
    frameValues().values.forEach((v, i) => {
      const g = Math.round(v * 255);
      ctx.fillStyle = `rgb(${g},${g},${g})`;
      ctx.fillRect(i % FRAME_COLS, Math.floor(i / FRAME_COLS), 1, 1);
    });
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  // where the video is this hour the middle of everyone who just saw it
  const target = useMemo(() => {
    let sx = 0,
      sy = 0,
      n = 0;
    for (const [x, y, , firstSeen] of spread.households) {
      if (firstSeen >= 0 && firstSeen <= hour && firstSeen >= hour - 3) {
        sx += x;
        sy += y;
        n++;
      }
    }
    return n
      ? new THREE.Vector3(sx / n - gridW / 2, 14, sy / n - gridH / 2)
      : null;
  }, [spread, hour, gridW, gridH]);

  useFrame(() => {
    if (!ref.current) return;
    if (target) ref.current.position.lerp(target, 0.06);
    ref.current.quaternion.copy(camera.quaternion);
    ref.current.material.opacity +=
      ((target ? 1 : 0.25) - ref.current.material.opacity) * 0.05;
    if (target && ref.current.position.distanceTo(target) > 0.05) invalidate();
  });

  return (
    <mesh ref={ref} position={[0, 14, 0]}>
      <planeGeometry args={[18, 12]} />
      <meshBasicMaterial
        map={texture}
        transparent
        opacity={1}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

// the slow turn of the camera as time passes so the city never feels still
function CameraRig({ hour }) {
  const { camera, size, invalidate } = useThree();
  const goal = useMemo(() => new THREE.Vector3(), []);

  // when the hour changes ask for a redraw
  useEffect(() => {
    invalidate();
  }, [hour, invalidate]);

  useFrame(() => {
    const angle = Math.PI / 4 + hour * 0.004;
    goal.set(Math.sin(angle) * 120, 110, Math.cos(angle) * 120);
    camera.position.lerp(goal, 0.08);
    const zoom = size.width / 105;
    camera.zoom += (zoom - camera.zoom) * 0.1;
    camera.updateProjectionMatrix();
    camera.lookAt(0, 0, 0);
    // keep drawing only until the camera settles
    if (
      camera.position.distanceTo(goal) > 0.05 ||
      Math.abs(camera.zoom - zoom) > 0.01
    )
      invalidate();
  });
  return null;
}

function City3D({ spread, hour }) {
  const [attempt, setAttempt] = useState(0);
  if (!spread) return null;

  return (
    <div
      className="city3d"
      role="img"
      aria-label={`3D model of New York. Households light up as the video reaches them. Hour ${hour}.`}
    >
      <Canvas
        key={attempt}
        frameloop="demand"
        orthographic
        dpr={[1, 1.5]}
        gl={{ antialias: false, powerPreference: "high-performance" }}
        camera={{ position: [85, 110, 85], zoom: 6, near: -1000, far: 1000 }}
        style={{ background: "#0E0E0E" }}
        onCreated={({ gl }) => {
          gl.setClearColor("#0E0E0E");
          // if the graphics crash, rebuild the canvas instead of showing a broken box
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            setTimeout(() => setAttempt((a) => a + 1), 300);
          });
        }}
      >
        <ambientLight intensity={1.4} />
        <directionalLight position={[-40, 80, 30]} intensity={1.6} />
        <Households spread={spread} hour={hour} />
        <VideoSlab spread={spread} hour={hour} />
        <CameraRig hour={hour} />
      </Canvas>
    </div>
  );
}
export default memo(City3D);
