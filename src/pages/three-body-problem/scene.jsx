/* eslint-disable react/no-unknown-property */

import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

import { advance, centre } from './model';

const SCALE = 200;
const TRAIL = 900;
const BACKGROUND = new THREE.Color('#0b1636');

const Trail = ({ color, faint, trailRef }) => {
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(TRAIL * 3), 3)
    );
    g.setAttribute(
      'color',
      new THREE.BufferAttribute(new Float32Array(TRAIL * 3), 3)
    );
    g.setDrawRange(0, 0);
    return g;
  }, []);

  const tint = useMemo(
    () => BACKGROUND.clone().lerp(new THREE.Color(color), faint ? 0.45 : 1),
    [color, faint]
  );

  trailRef.current = { geometry, tint, count: 0 };

  return (
    <line geometry={geometry}>
      <lineBasicMaterial vertexColors />
    </line>
  );
};

const push = (trail, [x, y, z]) => {
  const { geometry, tint } = trail;
  const position = geometry.attributes.position;
  const colour = geometry.attributes.color;
  const n = Math.min(trail.count + 1, TRAIL);
  position.array.copyWithin(0, 3, TRAIL * 3);
  position.array.set([x, y, z], (TRAIL - 1) * 3);
  for (let i = 0; i < n; i++) {
    const t = (i + 1) / n;
    const c = BACKGROUND.clone().lerp(tint, t);
    colour.array.set([c.r, c.g, c.b], (TRAIL - n + i) * 3);
  }
  trail.count = n;
  geometry.setDrawRange(TRAIL - n, n);
  position.needsUpdate = true;
  colour.needsUpdate = true;
};

const Bodies = ({ system, colors, faint, onPick, picked, running }) => {
  const meshes = useRef([]);
  const trails = useRef(colors.map(() => ({ current: null })));

  useFrame(() => {
    system.current.bodies.forEach((body, i) => {
      const p = body.p.map(x => x * SCALE);
      meshes.current[i]?.position.set(...p);
      if (running && trails.current[i].current)
        push(trails.current[i].current, p);
    });
  });

  return colors.map((color, i) => {
    const radius = 6 + 10 * Math.cbrt(system.current.bodies[i].m);
    return (
      <group key={i}>
        <Trail color={color} faint={faint} trailRef={trails.current[i]} />
        <mesh
          ref={el => (meshes.current[i] = el)}
          onPointerDown={
            onPick &&
            (e => {
              e.stopPropagation();
              onPick(i, e);
            })
          }
        >
          <sphereGeometry args={[radius, 20, 14]} />
          <meshBasicMaterial
            color={color}
            wireframe={!picked || picked !== i + 1}
            transparent={faint}
            opacity={faint ? 0.35 : 1}
          />
        </mesh>
      </group>
    );
  });
};

const Scene = ({
  system,
  twin,
  showTwin,
  running,
  speed,
  follow,
  colors,
  picked,
  onPick,
  onDrag,
  onDrop,
  dragging,
  onTick,
}) => {
  const controls = useThree(state => state.controls);
  const camera = useThree(state => state.camera);
  const focus = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    if (running) {
      const time = Math.min(delta, 0.1) * speed;
      advance(system.current, time);
      advance(twin.current, time);
    }

    if (follow && controls) {
      const target = new THREE.Vector3(
        ...centre(system.current).map(x => x * SCALE)
      );
      const shift = target.clone().sub(focus.current).multiplyScalar(0.08);
      focus.current.add(shift);
      controls.target.add(shift);
      camera.position.add(shift);
    }

    onTick();
  });

  return (
    <>
      <Bodies
        system={system}
        colors={colors}
        picked={picked}
        onPick={onPick}
        running={running}
      />
      {showTwin && (
        <Bodies system={twin} colors={colors} faint running={running} />
      )}
      {dragging && (
        <mesh
          onPointerMove={e => onDrag(e.point.toArray().map(x => x / SCALE))}
          onPointerUp={onDrop}
        >
          <planeGeometry args={[100000, 100000]} />
          <meshBasicMaterial visible={false} />
        </mesh>
      )}
    </>
  );
};

export default Scene;
