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

const Arrow = ({ from: [x1, y1], to: [x2, y2], dashed }) => {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = [angle - 0.45, angle + 0.45]
    .map(a => `${x2 - 5 * Math.cos(a)},${y2 - 5 * Math.sin(a)}`)
    .join(` ${x2},${y2} `);
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        strokeDasharray={dashed ? '2 2' : undefined}
      />
      <polyline points={head} />
    </g>
  );
};

export const Utf8Figure = () => {
  const tiles = [
    { x: 0, y: 0, text: '£', glyph: true },
    { x: 0, y: 84, text: 'C2', label: 'byte 1 · 110xxxxx' },
    { x: 0, y: 148, text: 'A3', label: 'byte 2 · 10xxxxxx' },
  ];

  return (
    <Svg viewBox="-200 -20 340 200">
      <Arrow from={pt(30, 62, 10)} to={pt(30, 82, 10)} />
      {tiles.map(({ x, y, text, glyph, label }) => (
        <g key={text}>
          <Box x={x} y={y} w={60} d={60} h={10} />
          <text
            x={pt(x + 30, y + 30, 10)[0]}
            y={pt(x + 30, y + 30, 10)[1]}
            textAnchor="middle"
            dominantBaseline="central"
            className={`fill-blue stroke-none ${glyph ? 'font-sans' : 'font-mono'}`}
            fontSize={glyph ? 30 : 16}
          >
            {text}
          </text>
          {label && (
            <Callout from={[x + 60, y + 30, 5]} to={40}>
              {label}
            </Callout>
          )}
        </g>
      ))}
      <Callout from={[60, 30, 5]} to={40}>
        U+00A3
      </Callout>
    </Svg>
  );
};

export const NeuralNetworkFigure = () => {
  const D = 70;
  const H = 56;
  const gap = 46;
  const layout = [
    [
      [18, 28],
      [52, 28],
    ],
    [
      [14, 14],
      [35, 28],
      [56, 42],
    ],
    [
      [18, 14],
      [52, 14],
      [18, 42],
      [52, 42],
    ],
    [[35, 28]],
  ];
  const nodes = layout.map((layer, i) =>
    layer.map(([y, z]) => [i * gap, y, H - z])
  );
  const lit = [0, 2, 1, 0];
  const weight = (i, j, k) => 0.12 + ((i * 7 + j * 5 + k * 3) % 5) * 0.12;

  return (
    <Svg viewBox="-92 -70 240 180">
      {nodes.map((_, i) => (
        <polygon
          key={i}
          strokeDasharray="3 3"
          strokeOpacity={0.5}
          className="fill-blue-soft/40"
          points={points([
            [i * gap, 0, 0],
            [i * gap, D, 0],
            [i * gap, D, H],
            [i * gap, 0, H],
          ])}
        />
      ))}
      {nodes.slice(1).flatMap((layer, i) =>
        layer.flatMap((to, k) =>
          nodes[i].map((from, j) => {
            const on = lit[i] === j && lit[i + 1] === k;
            const [x1, y1] = pt(...from);
            const [x2, y2] = pt(...to);
            return (
              <line
                key={`${i}-${j}-${k}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                strokeWidth={on ? 1.6 : 1}
                strokeOpacity={on ? 1 : weight(i, j, k)}
              />
            );
          })
        )
      )}
      {nodes.flatMap((layer, i) =>
        layer.map((p, j) => {
          const [cx, cy] = pt(...p);
          return (
            <circle
              key={`${i}-${j}`}
              cx={cx}
              cy={cy}
              r={4.5}
              className={lit[i] === j ? 'fill-blue' : 'fill-paper'}
            />
          );
        })
      )}
      <Label x={pt(0, D, H / 2)[0] - 6} y={pt(0, D, H / 2)[1]} anchor="end">
        x, y
      </Label>
    </Svg>
  );
};

export const ThreeBodyFigure = () => {
  const curve = t => [110 + 88 * Math.sin(t), 70 + 34 * Math.sin(2 * t)];
  const orbit = Array.from({ length: 121 }, (_, k) =>
    curve((k / 120) * 2 * Math.PI)
  );
  const t0 = 0.55;
  const bodies = [0, 1, 2].map(i => {
    const t = t0 + (i * 2 * Math.PI) / 3;
    const trail = Array.from({ length: 13 }, (_, k) =>
      curve(t - 1.3 + (k / 12) * 1.3)
    );
    return { pos: curve(t), trail, label: `m${'₁₂₃'[i]}` };
  });

  return (
    <Svg viewBox="10 20 200 116">
      <polyline
        points={orbit.map(p => p.join(',')).join(' ')}
        strokeOpacity={0.2}
      />
      <polygon
        points={bodies.map(b => b.pos.join(',')).join(' ')}
        strokeDasharray="2 3"
        strokeOpacity={0.6}
      />
      {bodies.map(({ trail }, i) =>
        trail.slice(1).map(([x2, y2], k) => {
          const [x1, y1] = trail[k];
          return (
            <line
              key={`${i}-${k}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              strokeWidth={2}
              strokeOpacity={(k + 1) / 12}
            />
          );
        })
      )}
      {bodies.map(({ pos: [cx, cy], label }, i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={8} className="fill-blue-mid" />
          <circle
            cx={cx - 2.5}
            cy={cy - 2.5}
            r={2}
            className="fill-paper stroke-none"
          />
          <Label x={cx + 11} y={cy - 9} caps={false}>
            {label}
          </Label>
        </g>
      ))}
      <Label x={14} y={128} caps={false}>
        m₁ = m₂ = m₃
      </Label>
    </Svg>
  );
};

const Can = ({ x, y, label, variant = 'public' }) => {
  const rx = 16;
  const ry = 5;
  const h = 20;
  const body = {
    secret: 'fill-paper',
    public: 'fill-blue-soft',
    mixed: 'fill-blue-mid',
    shared: 'fill-blue',
  }[variant];
  return (
    <g strokeDasharray={variant === 'secret' ? '2 2' : undefined}>
      <path
        d={`M${x - rx},${y} V${y + h} A${rx} ${ry} 0 0 0 ${x + rx},${y + h} V${y} Z`}
        className={body}
      />
      <ellipse cx={x} cy={y} rx={rx} ry={ry} className="fill-paper" />
      <text
        x={x}
        y={y + h / 2 + 2}
        textAnchor="middle"
        dominantBaseline="central"
        className={`stroke-none font-mono ${variant === 'shared' ? 'fill-paper' : 'fill-blue'}`}
        fontSize={10}
      >
        {label}
      </text>
    </g>
  );
};

export const DiffieHellmanFigure = () => {
  const L = 50;
  const M = 130;
  const R = 210;
  const rows = [22, 82, 142];
  const top = (x, row) => [x, rows[row] - 9];
  const bottom = (x, row) => [x, rows[row] + 29];

  return (
    <Svg viewBox="22 -12 216 192">
      <Label x={L} y={4} anchor="middle">
        Alice
      </Label>
      <Label x={R} y={4} anchor="middle">
        Bob
      </Label>
      <Arrow from={bottom(L, 0)} to={top(L, 1)} />
      <Arrow from={bottom(R, 0)} to={top(R, 1)} />
      <Arrow from={[M - 18, rows[0] + 22]} to={[L + 20, rows[1] - 4]} />
      <Arrow from={[M + 18, rows[0] + 22]} to={[R - 20, rows[1] - 4]} />
      <Arrow from={bottom(L, 1)} to={[R - 18, rows[2] - 6]} dashed />
      <Arrow from={bottom(R, 1)} to={[L + 18, rows[2] - 6]} dashed />
      <Can x={L} y={rows[0]} label="a" variant="secret" />
      <Can x={M} y={rows[0]} label="g" />
      <Can x={R} y={rows[0]} label="b" variant="secret" />
      <Can x={L} y={rows[1]} label="gᵃ" variant="mixed" />
      <Can x={R} y={rows[1]} label="gᵇ" variant="mixed" />
      <Can x={L} y={rows[2]} label="gᵇᵃ" variant="shared" />
      <Can x={R} y={rows[2]} label="gᵃᵇ" variant="shared" />
      <path d={`M${M - 6},${rows[2] + 8} h12 M${M - 6},${rows[2] + 13} h12`} />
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
