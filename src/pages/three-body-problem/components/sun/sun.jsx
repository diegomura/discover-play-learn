/* eslint-disable react/no-unknown-property */

import { useEffect, useRef, useState } from 'react';

const Sun = ({ position, mass, color }) => {
  const meshRef = useRef();

  const [hovered, setHover] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    meshRef.current.position.x = position[0];
    meshRef.current.position.y = position[1];
    meshRef.current.position.z = position[2];
  }, [position]);

  return (
    <mesh
      ref={meshRef}
      scale={active ? 1.5 : 1}
      position={position}
      onClick={() => setActive(!active)}
      onPointerOver={() => setHover(true)}
      onPointerOut={() => setHover(false)}
    >
      <sphereGeometry args={[mass / 3, 16, 12]} />
      <meshBasicMaterial color={hovered ? '#ffffff' : color} wireframe />
    </mesh>
  );
};

export default Sun;
