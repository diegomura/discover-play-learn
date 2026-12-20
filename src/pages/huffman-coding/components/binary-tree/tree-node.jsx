function TreeNode({ node, x, y, size, onHover }) {
  const labelYOffset = node.weight ? size / 2.8 : size / 5;
  const weightYOffset = node.label ? size / 6 : size / -20;

  return (
    <g onMouseEnter={() => onHover(node)} onMouseLeave={() => onHover(null)}>
      {node.label && (
        <rect
          x={x}
          y={y}
          rx={size / 12}
          ry={size / 12}
          width={size}
          height={size}
          className="fill-paper stroke-blue"
          strokeWidth={size / 30}
        />
      )}

      {!node.label && (
        <circle
          cx={x + size / 2}
          cy={y + size / 2}
          r={size / 2}
          className="fill-paper stroke-blue"
          strokeWidth={size / 30}
        />
      )}

      {node.weight && (
        <>
          <text
            x={x + size / 2}
            y={y + size / 2 - weightYOffset}
            fontSize={size / 4}
            textAnchor="middle"
            className="cursor-default fill-ink font-mono"
          >
            {node.weight.toFixed(4)}
          </text>

          {node.label && (
            <line
              x1={x}
              y1={y + size / 2 - 10}
              x2={x + size}
              y2={y + size / 2 - 10}
              className="stroke-blue-mid"
              strokeWidth={size / 44}
            />
          )}
        </>
      )}

      {node.label && (
        <text
          x={x + size / 2}
          y={y + size / 2 + labelYOffset}
          fontSize={size / 2}
          textAnchor="middle"
          className="cursor-default fill-blue font-sans"
        >
          {node.label}
        </text>
      )}
    </g>
  );
}

export default TreeNode;
