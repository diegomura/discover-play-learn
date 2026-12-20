/* eslint-disable react/no-unknown-property */

import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';

import createModel from '#/three-body';

import Sun from './components/sun';
import Axes from './components/axes';
import Grid from './components/grid';
import Path from './components/path';

const bodies = [
  {
    id: 1,
    mass: 30,
    velocity: [0, 0.08, 0],
    position: [400, 0, 25],
    color: '#ffffff',
  },
  {
    id: 2,
    mass: 30,
    velocity: [0, -0.12, 0],
    position: [-400, 0, -30],
    color: '#8fa6ff',
  },
  {
    id: 3,
    mass: 30,
    velocity: [0, 0, 0.04],
    position: [0, 0, -350],
    color: '#ffb25b',
  },
];

const model = createModel(bodies);

const camera = {
  position: [500, 500, 500],
  fov: 60,
  up: [0, 0, 1],
  far: 25000,
};

const ThreeBodyProblem = () => {
  const [positions, setPositions] = useState(model.getPositions());

  useEffect(() => {
    const animate = () => {
      model.next();
      setPositions(model.getPositions());

      requestAnimationFrame(() => animate());
    };

    animate();
  }, []);

  return (
    <div className="absolute inset-0">
      <Canvas camera={camera} style={{ backgroundColor: '#0b1636' }}>
        <OrbitControls />

        <ambientLight />
        <pointLight position={[10, 10, 10]} />

        {bodies.map((sun, i) => (
          <Sun
            key={sun.id}
            mass={sun.mass}
            color={sun.color}
            position={positions[i]}
          />
        ))}

        {bodies.map((sun, i) => (
          <Path key={sun.id} color={sun.color} position={positions[i]} />
        ))}

        <Stars radius={8000} count={3000} factor={3} saturation={0} speed={0} />

        <Grid />

        <Axes />
      </Canvas>
    </div>
  );
};

export default ThreeBodyProblem;
