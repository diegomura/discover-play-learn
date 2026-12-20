const C = Math.cos(Math.PI / 6);
const S = 0.5;

const pt = (x, y, z = 0) => [(x - y) * C, (x + y) * S - z];

const points = list =>
  list
    .map(p =>
      pt(...p)
        .map(n => n.toFixed(1))
        .join(',')
    )
    .join(' ');

// Maps a flat 2D drawing onto the iso ground plane at height z
const onPlane = (z = 0) =>
  `translate(0 ${-z}) matrix(${C} ${S} ${-C} ${S} 0 0)`;

const Svg = ({ viewBox, children }) => (
  <svg
    viewBox={viewBox}
    className="h-full w-full text-blue"
    stroke="currentColor"
    strokeWidth={1}
    strokeLinejoin="round"
    strokeLinecap="round"
    fill="none"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const Box = ({
  x = 0,
  y = 0,
  z = 0,
  w,
  d,
  h,
  top = 'fill-paper',
  side = 'fill-blue-soft',
  front = 'fill-blue-mid',
}) => (
  <g>
    <polygon
      className={side}
      points={points([
        [x + w, y, z],
        [x + w, y + d, z],
        [x + w, y + d, z + h],
        [x + w, y, z + h],
      ])}
    />
    <polygon
      className={front}
      points={points([
        [x, y + d, z],
        [x + w, y + d, z],
        [x + w, y + d, z + h],
        [x, y + d, z + h],
      ])}
    />
    <polygon
      className={top}
      points={points([
        [x, y, z + h],
        [x + w, y, z + h],
        [x + w, y + d, z + h],
        [x, y + d, z + h],
      ])}
    />
  </g>
);

const Label = ({ x, y, children, anchor = 'start', caps = true }) => (
  <text
    x={x}
    y={y}
    textAnchor={anchor}
    dominantBaseline="central"
    className={`fill-blue stroke-none font-mono ${caps ? 'uppercase' : ''}`}
    fontSize={7}
  >
    {children}
  </text>
);

const Callout = ({ from, to, caps, children }) => {
  const [x1, y1] = pt(...from);
  return (
    <g>
      <circle cx={x1} cy={y1} r={1.5} className="fill-blue stroke-none" />
      <polyline points={`${x1},${y1} ${to - 4},${y1}`} strokeDasharray="2 2" />
      <Label x={to} y={y1} caps={caps}>
        {children}
      </Label>
    </g>
  );
};

const Dashed = ({ a, b }) => {
  const [x1, y1] = pt(...a);
  const [x2, y2] = pt(...b);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} strokeDasharray="3 3" />;
};

export const Utf8Figure = () => {
  const slabs = [
    { z: 124, text: '£', glyph: true, label: 'U+00A3' },
    { z: 62, text: 'C2', label: 'byte 1 · 110xxxxx' },
    { z: 0, text: 'A3', label: 'byte 2 · 10xxxxxx' },
  ];

  return (
    <Svg viewBox="-130 -150 320 235">
      {slabs.map((slab, i) => {
        const next = slabs[i + 1];
        return (
          <g key={slab.text}>
            {next &&
              [
                [0, 70],
                [70, 70],
                [70, 0],
              ].map(([x, y]) => (
                <Dashed
                  key={`${x}${y}`}
                  a={[x, y, slab.z]}
                  b={[x, y, next.z + 10]}
                />
              ))}
            <Box w={70} d={70} h={10} z={slab.z} />
            <text
              transform={onPlane(slab.z + 10)}
              x={35}
              y={36}
              textAnchor="middle"
              dominantBaseline="central"
              className={`fill-blue stroke-none ${slab.glyph ? 'font-sans' : 'font-mono'}`}
              fontSize={slab.glyph ? 40 : 20}
            >
              {slab.text}
            </text>
            <Callout from={[70, 0, slab.z + 5]} to={74}>
              {slab.label}
            </Callout>
          </g>
        );
      })}
    </Svg>
  );
};

export const NeuralNetworkFigure = () => {
  const layers = [2, 3, 4, 1];
  const D = 90;
  const H = 70;
  const nodes = layers.map((count, i) =>
    Array.from({ length: count }, (_, j) => [
      i * 45,
      ((j + 1) * D) / (count + 1),
      H / 2 + (j % 2 ? 10 : -10) * (count > 2 ? 1 : 0),
    ])
  );

  return (
    <Svg viewBox="-110 -45 260 170">
      {nodes.map((layer, i) => (
        <polygon
          key={i}
          strokeDasharray="3 3"
          className="fill-paper/0"
          points={points([
            [i * 45, 0, 0],
            [i * 45, D, 0],
            [i * 45, D, H],
            [i * 45, 0, H],
          ])}
        />
      ))}
      {nodes.slice(1).flatMap((layer, i) =>
        layer.flatMap((to, k) =>
          nodes[i].map((from, j) => {
            const [x1, y1] = pt(...from);
            const [x2, y2] = pt(...to);
            return (
              <line
                key={`${i}-${j}-${k}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                strokeOpacity={0.45}
              />
            );
          })
        )
      )}
      {nodes.flat().map(([x, y, z], i) => (
        <Box key={i} x={x - 4} y={y - 4} z={z - 4} w={8} d={8} h={8} />
      ))}
      <Label x={pt(0, D, 0)[0]} y={pt(0, D, 0)[1] + 12} anchor="middle">
        in
      </Label>
      <Label x={pt(135, D, 0)[0]} y={pt(135, D, 0)[1] + 12} anchor="middle">
        out
      </Label>
    </Svg>
  );
};

export const ThreeBodyFigure = () => {
  const bodies = [0, 1, 2].map(i => {
    const phase = (i * 2 * Math.PI) / 3;
    const trail = Array.from({ length: 120 }, (_, k) => {
      const t = (k / 119) * Math.PI * 0.9 + phase;
      const r = 45 + 14 * Math.cos(3 * t);
      return [
        60 + r * Math.cos(t),
        60 + r * Math.sin(t),
        18 + 10 * Math.sin(2 * t),
      ];
    });
    const [hx, hy, hz] = trail[trail.length - 1];
    return {
      trail: trail.map(p => pt(...p)),
      head: pt(hx, hy, hz),
      shadow: pt(hx, hy, 0),
    };
  });

  return (
    <Svg viewBox="-125 -15 250 150">
      <g transform={onPlane(0)} strokeOpacity={0.25}>
        {Array.from({ length: 7 }, (_, i) => (
          <g key={i}>
            <line x1={i * 20} y1={0} x2={i * 20} y2={120} />
            <line x1={0} y1={i * 20} x2={120} y2={i * 20} />
          </g>
        ))}
      </g>
      {bodies.map(({ trail, head, shadow }, i) => (
        <g key={i}>
          <polyline
            points={trail.map(p => p.join(',')).join(' ')}
            strokeDasharray={i === 0 ? undefined : '3 2'}
          />
          <line
            x1={head[0]}
            y1={head[1]}
            x2={shadow[0]}
            y2={shadow[1]}
            strokeOpacity={0.4}
          />
          <ellipse
            cx={shadow[0]}
            cy={shadow[1]}
            rx={6}
            ry={3}
            className="fill-blue-soft"
          />
          <circle cx={head[0]} cy={head[1]} r={7} className="fill-blue-mid" />
          <ellipse
            cx={head[0]}
            cy={head[1]}
            rx={7}
            ry={2.5}
            strokeOpacity={0.6}
          />
        </g>
      ))}
      <Label x={-120} y={128} caps={false}>
        m₁ = m₂ = m₃
      </Label>
    </Svg>
  );
};

export const DiffieHellmanFigure = () => {
  const arrow = (from, to) => {
    const [x1, y1] = pt(...from);
    const [x2, y2] = pt(...to);
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const head = [angle - 0.4, angle + 0.4].map(
      a => `${x2 - 6 * Math.cos(a)},${y2 - 6 * Math.sin(a)}`
    );
    return (
      <g>
        <line x1={x1} y1={y1} x2={x2} y2={y2} />
        <polyline points={`${head[0]} ${x2},${y2} ${head[1]}`} />
      </g>
    );
  };
  const [ax, ay] = pt(60, 0, 18);
  const [bx, by] = pt(60, 18, 18);

  return (
    <Svg viewBox="-80 -80 270 195">
      <Box x={0} y={0} z={0} w={120} d={18} h={4} />
      <Box x={-40} y={-12} z={0} w={36} d={42} h={34} />
      <Box x={124} y={-12} z={0} w={36} d={42} h={34} />
      <text
        transform={onPlane(34)}
        x={-22}
        y={9}
        textAnchor="middle"
        dominantBaseline="central"
        className="fill-blue stroke-none font-mono"
        fontSize={16}
      >
        A
      </text>
      <text
        transform={onPlane(34)}
        x={142}
        y={9}
        textAnchor="middle"
        dominantBaseline="central"
        className="fill-blue stroke-none font-mono"
        fontSize={16}
      >
        B
      </text>
      {arrow([8, 2, 14], [112, 2, 14])}
      {arrow([112, 16, 14], [8, 16, 14])}
      <Label x={ax + 6} y={ay - 10} caps={false}>
        gᵃ mod p
      </Label>
      <Label x={bx - 6} y={by + 24} anchor="end" caps={false}>
        gᵇ mod p
      </Label>
    </Svg>
  );
};

export const HuffmanFigure = () => {
  const nodes = [
    { x: 60, y: 14 },
    { x: 34, y: 42, p: 0, bit: 0 },
    { x: 92, y: 42, p: 0, bit: 1, leaf: 'e' },
    { x: 16, y: 70, p: 1, bit: 0, leaf: 't' },
    { x: 52, y: 70, p: 1, bit: 1 },
    { x: 38, y: 96, p: 4, bit: 0, leaf: 'a' },
    { x: 66, y: 96, p: 4, bit: 1, leaf: 'o' },
  ];
  const H = 112;
  // Upright plane y = 0: u runs along x, v runs down from the panel's top edge
  const panel = `translate(0 ${-H}) matrix(${C} ${S} 0 1 0 0)`;

  return (
    <Svg viewBox="-30 -125 250 190">
      <Box
        x={0}
        y={-6}
        z={0}
        w={120}
        d={6}
        h={H}
        top="fill-blue-soft"
        front="fill-paper"
      />
      <g transform={panel}>
        {nodes.map((n, i) => {
          if (n.p === undefined) return null;
          const p = nodes[n.p];
          return (
            <g key={i}>
              <line x1={p.x} y1={p.y} x2={n.x} y2={n.y} />
              <text
                x={(p.x + n.x) / 2 + (n.bit ? 5 : -5)}
                y={(p.y + n.y) / 2 - 3}
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-blue stroke-none font-mono"
                fontSize={8}
              >
                {n.bit}
              </text>
            </g>
          );
        })}
        {nodes.map((n, i) =>
          n.leaf ? (
            <g key={i}>
              <rect
                x={n.x - 7}
                y={n.y - 7}
                width={14}
                height={14}
                className="fill-blue-soft"
              />
              <text
                x={n.x}
                y={n.y}
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-blue stroke-none font-mono"
                fontSize={9}
              >
                {n.leaf}
              </text>
            </g>
          ) : (
            <circle key={i} cx={n.x} cy={n.y} r={4} className="fill-paper" />
          )
        )}
      </g>
      <Callout from={[38 + 7, 0, H - 96]} to={130} caps={false}>
        a → 100
      </Callout>
      <Callout from={[92 + 7, 0, H - 42]} to={130} caps={false}>
        e → 1
      </Callout>
    </Svg>
  );
};
