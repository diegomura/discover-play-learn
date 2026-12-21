import { useState } from 'react';

const R = 20;

const columnX = (layer, total) => 90 + (layer * 460) / (total - 1);

const title = (layer, total) =>
  layer === 0 ? 'Input' : layer === total - 1 ? 'Output' : 'Hidden';

const position = (layer, j, count, total) => [
  columnX(layer, total),
  215 + (j - (count - 1) / 2) * Math.min(62, 330 / Math.max(count - 1, 1)),
];

const tone = value => (value >= 0 ? 'var(--blue)' : 'var(--warm)');

const Network = ({ mlp, activations }) => {
  const [hovered, setHovered] = useState(null);

  const total = activations.length;

  const weights = mlp.layers.flatMap((layer, i) =>
    layer.neurons.flatMap((neuron, k) =>
      neuron.weights.map((weight, j) => ({
        id: `${i}-${j}-${k}`,
        from: position(i, j, activations[i].length, total),
        to: position(i + 1, k, layer.neurons.length, total),
        value: weight.data,
      }))
    )
  );

  return (
    <svg viewBox="0 0 640 410" className="w-full font-mono">
      {activations.map((_, i) => (
        <text
          key={i}
          x={columnX(i, total)}
          y={24}
          textAnchor="middle"
          className="fill-muted uppercase"
          fontSize={11}
          letterSpacing="0.08em"
        >
          {title(i, total)}
        </text>
      ))}

      {weights.map(({ id, from, to, value }) => (
        <line
          key={id}
          x1={from[0]}
          y1={from[1]}
          x2={to[0]}
          y2={to[1]}
          stroke={tone(value)}
          strokeWidth={0.5 + Math.min(Math.abs(value), 3) * 1.3}
          strokeOpacity={hovered?.id === id ? 1 : 0.55}
          onPointerEnter={() =>
            setHovered({
              id,
              text: `weight ${value.toFixed(2)}`,
              x: (from[0] + to[0]) / 2,
              y: (from[1] + to[1]) / 2,
            })
          }
          onPointerLeave={() => setHovered(null)}
          className="cursor-help"
        />
      ))}

      {activations.map((layer, i) =>
        layer.map((value, j) => {
          const [cx, cy] = position(i, j, layer.length, total);
          const neuron = mlp.layers[i - 1]?.neurons[j];
          return (
            <g key={`${i}-${j}`}>
              <circle cx={cx} cy={cy} r={R} className="fill-paper" />
              <circle
                cx={cx}
                cy={cy}
                r={R}
                fill={tone(value)}
                fillOpacity={i === 0 ? 0 : Math.min(Math.abs(value), 1) * 0.45}
                className="stroke-ink"
                strokeWidth={1}
              />
              <text
                x={cx}
                y={cy}
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-ink"
                fontSize={12}
              >
                {i === 0 ? value.toFixed(1) : value.toFixed(2)}
              </text>
              {i === 0 && (
                <text
                  x={cx - R - 10}
                  y={cy}
                  textAnchor="end"
                  dominantBaseline="central"
                  className="fill-ink"
                  fontSize={13}
                >
                  {j === 0 ? 'x ÷ 10' : 'y ÷ 10'}
                </text>
              )}
              {neuron && (
                <text
                  x={cx}
                  y={cy + R + 11}
                  textAnchor="middle"
                  className="fill-muted"
                  fontSize={10}
                >
                  bias {neuron.bias.data.toFixed(2)}
                </text>
              )}
              {i === activations.length - 1 && (
                <text
                  x={cx}
                  y={cy - R - 10}
                  textAnchor="middle"
                  fontSize={11}
                  fill={tone(value)}
                >
                  {value >= 0 ? 'blue' : 'orange'}
                </text>
              )}
            </g>
          );
        })
      )}

      {hovered && (
        <g pointerEvents="none">
          <rect
            x={hovered.x - 52}
            y={hovered.y - 13}
            width={104}
            height={26}
            className="fill-paper stroke-ink"
          />
          <text
            x={hovered.x}
            y={hovered.y}
            textAnchor="middle"
            dominantBaseline="central"
            className="fill-ink"
            fontSize={12}
          >
            {hovered.text}
          </text>
        </g>
      )}
    </svg>
  );
};

export default Network;
