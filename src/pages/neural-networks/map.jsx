import { useEffect, useRef } from 'react';

import { forward } from './model';

const SIZE = 480;
const RANGE = 11;
const STEP = 0.5;

const toPx = ([x, y]) => [
  ((x + RANGE) / (2 * RANGE)) * SIZE,
  ((RANGE - y) / (2 * RANGE)) * SIZE,
];

const DecisionMap = ({ mlp, version, data, point, onPoint }) => {
  const canvasRef = useRef();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = SIZE * ratio;
    canvas.height = SIZE * ratio;

    const ctx = canvas.getContext('2d');
    const css = getComputedStyle(canvas);
    const color = name => css.getPropertyValue(name).trim();
    const blue = color('--blue');
    const warm = color('--warm');

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = color('--paper');
    ctx.fillRect(0, 0, SIZE, SIZE);

    const cells = (2 * RANGE) / STEP;
    const grid = document.createElement('canvas');
    grid.width = cells;
    grid.height = cells;
    const gctx = grid.getContext('2d');
    for (let i = 0; i < cells; i++) {
      for (let j = 0; j < cells; j++) {
        const x = -RANGE + (i + 0.5) * STEP;
        const y = RANGE - (j + 0.5) * STEP;
        const [out] = forward(mlp, [x, y]).at(-1);
        gctx.globalAlpha = Math.min(Math.abs(out), 1) * 0.3;
        gctx.fillStyle = out >= 0 ? blue : warm;
        gctx.fillRect(i, j, 1, 1);
      }
    }
    ctx.drawImage(grid, 0, 0, SIZE, SIZE);

    ctx.globalAlpha = 1;
    ctx.strokeStyle = color('--muted');
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, SIZE / 2);
    ctx.lineTo(SIZE, SIZE / 2);
    ctx.moveTo(SIZE / 2, 0);
    ctx.lineTo(SIZE / 2, SIZE);
    ctx.stroke();

    ctx.fillStyle = color('--muted');
    ctx.font = '12px "Geist Mono Variable", monospace';
    ctx.fillText('x', SIZE - 14, SIZE / 2 - 8);
    ctx.fillText('y', SIZE / 2 + 8, 16);

    ctx.lineWidth = 1.5;
    ctx.strokeStyle = color('--paper');
    for (const { value, expected } of data) {
      const [px, py] = toPx(value);
      ctx.fillStyle = expected === 1 ? blue : warm;
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
    }

    const [px, py] = toPx(point);
    ctx.strokeStyle = color('--ink');
    ctx.beginPath();
    ctx.arc(px, py, 10, 0, 2 * Math.PI);
    ctx.moveTo(px - 16, py);
    ctx.lineTo(px - 6, py);
    ctx.moveTo(px + 6, py);
    ctx.lineTo(px + 16, py);
    ctx.moveTo(px, py - 16);
    ctx.lineTo(px, py - 6);
    ctx.moveTo(px, py + 6);
    ctx.lineTo(px, py + 16);
    ctx.stroke();
  }, [mlp, version, data, point]);

  const handlePointer = event => {
    const rect = event.currentTarget.getBoundingClientRect();
    const fx = (event.clientX - rect.left) / rect.width;
    const fy = (event.clientY - rect.top) / rect.height;
    const round = n => Math.round(n * 10) / 10;
    onPoint([round(fx * 2 * RANGE - RANGE), round(RANGE - fy * 2 * RANGE)]);
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={handlePointer}
      onPointerDown={handlePointer}
      className="aspect-square w-full cursor-crosshair touch-none border border-line"
    />
  );
};

export default DecisionMap;
