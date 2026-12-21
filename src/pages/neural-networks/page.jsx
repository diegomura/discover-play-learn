import { useEffect, useRef, useState } from 'react';

import MLP from '#/neural-networks/engine/mlp';
import Button from '%/components/button';

import DecisionMap from './map';
import Network from './network';
import { datasets, error, forward, scaled } from './model';

const MAX_ROUNDS = 3000;
const ROUNDS_PER_FRAME = 3;

const SIZES = [1, 2, 4, 6, 8];
const DEPTHS = [1, 2, 3];

const createMlp = (size, depth) =>
  new MLP({ nin: 2, nouts: [...Array(depth).fill(size), 1] });

const Picker = ({ label, options, value, onChange }) => (
  <div className="flex flex-wrap items-center gap-2">
    <span className="label mr-1">{label}</span>
    {options.map(([key, text]) => (
      <button
        key={key}
        type="button"
        onClick={() => onChange(key)}
        aria-pressed={key === value}
        className={
          key === value
            ? 'h-8 border border-blue bg-blue px-3 font-mono text-xs uppercase text-paper'
            : 'h-8 border border-line bg-paper px-3 font-mono text-xs uppercase hover:border-blue hover:text-blue'
        }
      >
        {text}
      </button>
    ))}
  </div>
);

const Sparkline = ({ values }) => {
  const max = Math.max(...values, 1e-9);
  const points = values
    .map(
      (v, i) =>
        `${(i / Math.max(values.length - 1, 1)) * 100},${24 - (v / max) * 22}`
    )
    .join(' ');
  return (
    <svg
      viewBox="0 0 100 26"
      preserveAspectRatio="none"
      className="hidden h-7 w-28 sm:block"
    >
      <polyline points={points} fill="none" className="stroke-blue" />
    </svg>
  );
};

const NeuralNetworks = () => {
  const [dataset, setDataset] = useState('quadrants');
  const [hidden, setHidden] = useState(4);
  const [depth, setDepth] = useState(2);
  const data = datasets[dataset].data;

  const mlpRef = useRef();
  if (!mlpRef.current) mlpRef.current = createMlp(hidden, depth);
  const mlp = mlpRef.current;

  const [version, setVersion] = useState(0);
  const [running, setRunning] = useState(false);
  const [round, setRound] = useState(0);
  const roundRef = useRef(0);
  const [history, setHistory] = useState(() => [error(mlp, data)]);
  const [point, setPoint] = useState([6, 8]);

  useEffect(() => {
    if (!running) return;

    const { next } = mlp.train({
      data: data.map(({ value }) => scaled(value)),
      expected: data.map(({ expected }) => expected),
    });
    let frame;

    const loop = () => {
      for (let i = 0; i < ROUNDS_PER_FRAME; i++) next();
      roundRef.current += ROUNDS_PER_FRAME;
      setRound(roundRef.current);
      if (roundRef.current >= MAX_ROUNDS) setRunning(false);
      setHistory(h => [...h, error(mlp, data)]);
      setVersion(v => v + 1);
      frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [running, mlp, data]);

  const reset = ({ size = hidden, layers = depth, set = dataset } = {}) => {
    mlpRef.current = createMlp(size, layers);
    setHidden(size);
    setDepth(layers);
    setDataset(set);
    setRunning(false);
    roundRef.current = 0;
    setRound(0);
    setHistory([error(mlpRef.current, datasets[set].data)]);
    setVersion(v => v + 1);
  };

  const activations = forward(mlp, point);
  const done = round >= MAX_ROUNDS;

  return (
    <>
      <div className="shrink-0 border-b border-line bg-paper px-5 py-4">
        <div className="flex flex-wrap gap-x-10 gap-y-3">
          <Picker
            label="Hidden layers"
            options={DEPTHS.map(n => [n, n])}
            value={depth}
            onChange={layers => reset({ layers })}
          />
          <Picker
            label="Neurons per layer"
            options={SIZES.map(n => [n, n])}
            value={hidden}
            onChange={size => reset({ size })}
          />
          <Picker
            label="Dataset"
            options={Object.entries(datasets).map(([key, { label }]) => [
              key,
              label,
            ])}
            value={dataset}
            onChange={set => reset({ set })}
          />
        </div>
        <p className="mt-3 max-w-4xl text-sm leading-relaxed text-muted">
          Dots are the training examples and the shading is the network&apos;s
          guess for every other point. Lines are weights: blue adds, orange
          subtracts, thicker is stronger. Hover or tap the map to see each
          neuron&apos;s output for that point.
        </p>
      </div>

      <div className="grid-paper flex min-h-0 flex-1 overflow-auto p-5 md:p-8">
        <div className="m-auto flex w-full max-w-6xl flex-col items-center gap-8 lg:flex-row lg:gap-12">
          <div className="w-full lg:flex-[1.5]">
            <Network mlp={mlp} activations={activations} />
          </div>

          <div className="w-full max-w-md lg:flex-1">
            <p className="label mb-2 text-right">
              x {point[0].toFixed(1)}, y {point[1].toFixed(1)}
            </p>
            <DecisionMap
              mlp={mlp}
              version={version}
              data={data}
              point={point}
              onPoint={setPoint}
            />
          </div>
        </div>
      </div>

      <div className="flex h-16 shrink-0 items-center gap-4 border-t border-line px-5">
        <p className="font-mono text-sm">
          <span className="label mr-2">Round</span>
          {round}
          <span className="label ml-4 mr-2">Error</span>
          {history[history.length - 1].toFixed(2)}
        </p>
        <Sparkline values={history} />

        <div className="flex-1" />

        <Button onClick={() => reset()}>Reset</Button>
        <Button
          variant="solid"
          onClick={() => setRunning(r => !r)}
          disabled={done}
        >
          {running ? 'Pause' : round > 0 ? 'Resume' : 'Train'}
        </Button>
      </div>
    </>
  );
};

export default NeuralNetworks;
