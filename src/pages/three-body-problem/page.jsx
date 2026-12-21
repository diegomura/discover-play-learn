import classNames from 'classnames';
import { useCallback, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Grid, OrbitControls, Stars } from '@react-three/drei';

import Button from '%/components/button';

import Scene from './scene';
import { SCENARIOS, createSystem, gap } from './model';

const COLORS = ['#ffffff', '#8fa6ff', '#ffb25b'];
const SPEEDS = [0.5, 1, 2, 4];
const NUDGE = 1e-5;
const MASSES = [1, 1, 1];
const POSITIONS = [null, null, null];

const camera = {
  position: [350, -550, 450],
  fov: 60,
  up: [0, 0, 1],
  far: 25000,
};

const Chip = ({ on, children, className, ...props }) => (
  <button
    type="button"
    aria-pressed={on}
    className={classNames(
      'h-8 border px-3 font-mono text-xs uppercase',
      on
        ? 'border-blue bg-blue text-paper'
        : 'border-line bg-paper hover:border-blue hover:text-blue',
      className
    )}
    {...props}
  >
    {children}
  </button>
);

const ThreeBodyProblem = () => {
  const [scenario, setScenario] = useState('chaos');
  const [masses, setMasses] = useState(MASSES);
  const [positions, setPositions] = useState(POSITIONS);
  const [version, setVersion] = useState(0);
  const [running, setRunning] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [follow, setFollow] = useState(true);
  const [showTwin, setShowTwin] = useState(false);
  const [picked, setPicked] = useState(null);
  const [dragging, setDragging] = useState(false);

  const bodiesFor = (key, m, p) =>
    SCENARIOS[key].bodies.map((b, i) => ({
      m: b.m * m[i],
      p: p[i] ?? b.p,
      v: b.v,
    }));

  const system = useRef();
  const twin = useRef();
  if (!system.current) {
    system.current = createSystem(bodiesFor(scenario, masses, positions));
    twin.current = createSystem(bodiesFor(scenario, masses, positions), NUDGE);
  }

  const restart = (key = scenario, m = masses, p = positions) => {
    system.current = createSystem(bodiesFor(key, m, p));
    twin.current = createSystem(bodiesFor(key, m, p), NUDGE);
    setVersion(v => v + 1);
  };

  const choose = key => {
    setScenario(key);
    setMasses(MASSES);
    setPositions(POSITIONS);
    setPicked(null);
    restart(key, MASSES, POSITIONS);
  };

  const setMass = value => {
    const next = masses.map((m, i) => (i === picked - 1 ? value : m));
    setMasses(next);
    restart(scenario, next, positions);
  };

  const pick = i => {
    setPicked(i + 1);
    setRunning(false);
    setDragging(true);
  };

  const drag = ([x, y]) => {
    const i = picked - 1;
    const z = (positions[i] ?? SCENARIOS[scenario].bodies[i].p)[2];
    const next = positions.map((p, j) => (j === i ? [x, y, z] : p));
    setPositions(next);
    system.current = createSystem(bodiesFor(scenario, masses, next));
    twin.current = createSystem(bodiesFor(scenario, masses, next), NUDGE);
  };

  const drop = () => {
    setDragging(false);
    setVersion(v => v + 1);
  };

  const time = useRef();
  const spread = useRef();
  const tick = useCallback(() => {
    if (time.current) time.current.textContent = system.current.t.toFixed(1);
    if (spread.current)
      spread.current.textContent = gap(
        system.current,
        twin.current
      ).toPrecision(2);
  }, []);

  return (
    <>
      <div className="shrink-0 border-b border-line bg-paper px-5 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="label mr-1">Scenario</span>
          {Object.entries(SCENARIOS).map(([key, { label }]) => (
            <Chip key={key} on={key === scenario} onClick={() => choose(key)}>
              {label}
            </Chip>
          ))}
        </div>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed sm:text-base">
          {SCENARIOS[scenario].caption}
        </p>
      </div>

      <div className="relative min-h-0 flex-1">
        <Canvas camera={camera} style={{ backgroundColor: '#0b1636' }}>
          <OrbitControls makeDefault enabled={!dragging} />
          <Scene
            key={version}
            system={system}
            twin={twin}
            showTwin={showTwin}
            running={running}
            speed={speed}
            follow={follow && !dragging}
            colors={COLORS}
            picked={picked}
            onPick={pick}
            onDrag={drag}
            onDrop={drop}
            dragging={dragging}
            onTick={tick}
          />
          <Stars
            radius={8000}
            count={3000}
            factor={3}
            saturation={0}
            speed={0}
          />
          <Grid
            rotation-x={Math.PI / 2}
            args={[10, 10]}
            cellSize={20}
            cellThickness={0.6}
            cellColor="#16265a"
            sectionSize={200}
            sectionThickness={0.8}
            sectionColor="#22336b"
            fadeDistance={5000}
            fadeStrength={3}
            infiniteGrid
          />
        </Canvas>

        <div className="absolute bottom-4 left-4 flex max-w-[calc(100%-2rem)] flex-col gap-2 border border-line bg-paper p-3">
          <div className="flex items-center gap-2">
            <span className="label mr-1">Body</span>
            {COLORS.map((color, i) => (
              <button
                key={color}
                type="button"
                aria-label={`Body ${i + 1}`}
                aria-pressed={picked === i + 1}
                onClick={() => setPicked(picked === i + 1 ? null : i + 1)}
                className={classNames(
                  'h-6 w-6 rounded-full border-2',
                  picked === i + 1 ? 'border-blue' : 'border-transparent'
                )}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
          {picked ? (
            <label className="flex items-center gap-2 font-mono text-xs">
              <span className="label">Mass</span>
              <input
                type="range"
                min={0.25}
                max={3}
                step={0.25}
                value={masses[picked - 1]}
                onChange={e => setMass(Number(e.target.value))}
                className="w-32 accent-[var(--blue)]"
              />
              {masses[picked - 1]}×
            </label>
          ) : null}
          <p className="text-xs text-muted">
            {picked
              ? 'Drag it in the scene to move where it starts.'
              : 'Pick a body, or grab one in the scene.'}
          </p>
        </div>
      </div>

      <div className="flex min-h-16 shrink-0 flex-wrap items-center gap-3 border-t border-line px-5 py-3">
        <p className="font-mono text-sm">
          <span className="label mr-2">Time</span>
          <span ref={time}>0.0</span>
          {showTwin && (
            <>
              <span className="label ml-4 mr-2">Twin gap</span>
              <span ref={spread}>0</span>
            </>
          )}
        </p>
        <div className="flex-1" />
        <Chip on={showTwin} onClick={() => setShowTwin(s => !s)}>
          Twin
        </Chip>
        <Chip on={follow} onClick={() => setFollow(f => !f)}>
          Keep centred
        </Chip>
        <div className="flex">
          {SPEEDS.map(s => (
            <Chip
              key={s}
              on={s === speed}
              onClick={() => setSpeed(s)}
              className="-ml-px"
            >
              {s}×
            </Chip>
          ))}
        </div>
        <Button onClick={() => restart()}>Restart</Button>
        <Button variant="solid" onClick={() => setRunning(r => !r)}>
          {running ? 'Pause' : 'Play'}
        </Button>
      </div>
    </>
  );
};

export default ThreeBodyProblem;
