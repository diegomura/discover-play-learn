import { useEffect, useMemo, useRef, useState } from 'react';

import { R, W, Y, layout, show } from './model';

const DURATION = 450;

const reduced = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const useTween = target => {
  const [shown, setShown] = useState(target);
  const current = useRef(target);

  useEffect(() => {
    const from = current.current;
    const start = performance.now();
    const duration = reduced() ? 0 : DURATION;
    let frame;

    const tick = now => {
      const t = duration ? Math.min(1, (now - start) / duration) : 1;
      const ease = 1 - (1 - t) ** 3;
      const next = {};
      for (const [id, to] of Object.entries(target)) {
        const at = from[id] ?? to;
        next[id] = {
          x: at.x + (to.x - at.x) * ease,
          y: at.y + (to.y - at.y) * ease,
        };
      }
      current.current = next;
      setShown(next);
      if (t < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return id => shown[id] ?? target[id];
};

const Tree = ({ step, total, depth, active, path, focus, onHover }) => {
  const { nodes, edges } = useMemo(() => layout(step.forest), [step.forest]);

  const target = useMemo(
    () => Object.fromEntries(nodes.map(({ id, x, y }) => [id, { x, y }])),
    [nodes]
  );

  const at = useTween(target);
  const onPath = new Set(path);

  return (
    <svg
      viewBox={`0 0 ${total * W} ${(depth - 1) * Y + 2 * R + 30}`}
      className="h-full max-h-full w-full font-mono"
    >
      {edges.map(edge => {
        const a = at(edge.from);
        const b = at(edge.to);
        const lit = onPath.has(edge.from) && onPath.has(edge.to);
        const color = edge.bit === '0' ? 'var(--warm)' : 'var(--blue)';
        return (
          <g key={edge.id}>
            <line
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={step.codes ? color : 'var(--muted)'}
              strokeWidth={lit ? 4 : 1.25}
            />
            {step.codes && (
              <text
                x={(a.x + b.x) / 2 + (edge.bit === '0' ? -9 : 9)}
                y={(a.y + b.y) / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={12}
                fill={color}
              >
                {edge.bit}
              </text>
            )}
          </g>
        );
      })}

      {nodes.map(({ id, node }) => {
        const { x, y } = at(id);
        const leaf = node.label !== undefined;
        const lit =
          onPath.has(id) || id === focus || (leaf && node.label === active);
        return (
          <g
            key={id}
            transform={`translate(${x} ${y})`}
            onMouseEnter={() => leaf && onHover(node.label)}
            onMouseLeave={() => leaf && onHover(null)}
            className={leaf ? 'cursor-default' : undefined}
          >
            {leaf ? (
              <rect
                x={-R}
                y={-R}
                width={2 * R}
                height={2 * R + 14}
                rx={3}
                fill={lit ? 'var(--blue-soft)' : 'var(--paper)'}
                stroke="var(--blue)"
                strokeWidth={lit ? 2 : 1}
              />
            ) : (
              <circle
                r={R}
                fill={lit ? 'var(--blue-soft)' : 'var(--paper)'}
                stroke={lit ? 'var(--blue)' : 'var(--ink)'}
                strokeWidth={lit ? 2 : 1}
              />
            )}
            {leaf ? (
              <>
                <text
                  y={-2}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={18}
                  fill="var(--blue)"
                  className="font-sans"
                >
                  {show(node.label)}
                </text>
                <text
                  y={R + 4}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={11}
                  fill="var(--muted)"
                >
                  {node.count}
                </text>
              </>
            ) : (
              <text
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={13}
                fill="var(--ink)"
              >
                {node.count}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

export default Tree;
