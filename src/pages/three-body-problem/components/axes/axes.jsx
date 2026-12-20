/* eslint-disable react/no-unknown-property */

import { useEffect, useRef } from 'react';

const Axes = ({
  xColor = '#ffb25b',
  yColor = '#8fa6ff',
  zColor = '#ffffff',
}) => {
  const ref = useRef(null);

  useEffect(() => {
    ref.current.setColors(xColor, yColor, zColor);
  }, [xColor, yColor, zColor]);

  return <axesHelper ref={ref} args={[50]} />;
};

export default Axes;
