import classNames from 'classnames';
import { useEffect, useMemo, useState } from 'react';

import Button from '%/components/button';

import Section from './components/section';
import Tree from './tree';
import { PRESETS, buildSteps, pathIds, show } from './model';

const STEP_MS = 900;
const BIT_MS = 220;

const Bar = ({ label, bits, max, className }) => (
  <div className="flex items-center gap-3 font-mono text-xs">
    <span className="label w-20 shrink-0">{label}</span>
    <div className="h-3 flex-1">
      <div
        className={classNames(
          'h-full transition-[width] duration-500',
          className
        )}
        style={{ width: `${(bits / max) * 100}%` }}
      />
    </div>
    <span className="w-16 shrink-0 text-right">{bits} bits</span>
  </div>
);

const HuffmanCodingPage = () => {
  const [text, setText] = useState(PRESETS[0].text);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [decode, setDecode] = useState(null);

  const run = useMemo(() => (text ? buildSteps(text) : null), [text]);
  const bitMs = text.length > 80 ? 4 : BIT_MS;
  const step = run?.steps[index];
  const last = run ? index === run.steps.length - 1 : false;

  useEffect(() => {
    if (!playing) return;
    if (last) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(
      () => setIndex(i => i + 1),
      run.steps.length > 30 ? STEP_MS / 3 : STEP_MS
    );
    return () => clearTimeout(timer);
  }, [playing, index, last, run]);

  useEffect(() => {
    if (!decode || decode.i >= run.chars.length) return;
    const timer = setTimeout(() => {
      setDecode(({ i, bit }) =>
        bit < run.codes[run.chars[i]].length
          ? { i, bit: bit + 1 }
          : { i: i + 1, bit: 0 }
      );
    }, bitMs);
    return () => clearTimeout(timer);
  }, [decode, run, bitMs]);

  const choose = value => {
    setText(value);
    setIndex(0);
    setPlaying(false);
    setDecode(null);
  };

  const go = delta => {
    setDecode(null);
    setIndex(i => i + delta);
  };

  const decoding = decode && decode.i < run.chars.length;
  const current = decoding ? run.chars[decode.i] : null;
  const written = decode
    ? decode.i + (current && decode.bit === run.codes[current].length ? 1 : 0)
    : 0;

  const reached = current && decode.bit === run.codes[current].length;
  const active = decoding ? (reached ? current : null) : hovered;
  const path =
    step?.codes && (decoding || active)
      ? pathIds(
          run.root,
          decoding ? run.codes[current].slice(0, decode.bit) : run.codes[active]
        )
      : [];

  const rows = run
    ? [...run.counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    : [];

  const caption = !run
    ? 'Type something to compress.'
    : decode
      ? decoding
        ? 'Decode: start at the top and follow the bits, 0 left and 1 right. Reaching a character writes it out and jumps back to the top.'
        : `Decoded all ${run.chars.length} characters from the bits alone. Nothing was lost.`
      : step.caption;

  return (
    <>
      <div className="shrink-0 border-b border-line bg-paper px-5 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="label mr-1">Text</span>
          {PRESETS.map(preset => (
            <button
              key={preset.label}
              type="button"
              onClick={() => choose(preset.text)}
              aria-pressed={preset.text === text}
              className={
                preset.text === text
                  ? 'h-8 border border-blue bg-blue px-3 font-mono text-xs text-paper'
                  : 'h-8 border border-line bg-paper px-3 font-mono text-xs hover:border-blue hover:text-blue'
              }
            >
              {preset.label}
            </button>
          ))}
          <input
            value={text}
            onChange={e => choose(e.target.value)}
            aria-label="Text to compress"
            className="h-8 min-w-0 flex-1 basis-48 border border-line bg-paper px-3 font-mono text-xs outline-none focus:border-blue"
          />
        </div>
        <p className="label mb-1 mt-4">
          {run &&
            !decode &&
            `Step ${index + 1} of ${run.steps.length} · ${step.title}`}
          {decode && 'Decode'}
        </p>
        <p className="max-w-3xl text-sm leading-relaxed sm:text-base">
          {caption}
        </p>
      </div>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="grid-paper flex min-h-0 flex-1 flex-col gap-4 p-5">
          <div className="min-h-0 flex-1">
            {run && (
              <Tree
                step={step}
                total={run.leaves}
                depth={run.depth}
                active={active}
                path={path}
                focus={decode ? null : step.focus}
                onHover={setHovered}
              />
            )}
          </div>
        </div>

        <aside className="flex h-[45%] shrink-0 flex-col border-t border-line lg:h-auto lg:w-[26rem] lg:border-l lg:border-t-0">
          <Section title="Table" className="flex-1 border-b border-line">
            <table className="w-full font-mono text-sm">
              <thead className="label text-left">
                <tr>
                  <th className="px-2 py-1 font-normal">Char</th>
                  <th className="px-2 py-1 font-normal">Count</th>
                  <th className="px-2 py-1 font-normal">Code</th>
                  <th className="px-2 py-1 text-right font-normal">Bits</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([char, count]) => (
                  <tr
                    key={char}
                    onMouseEnter={() => setHovered(char)}
                    onMouseLeave={() => setHovered(null)}
                    className={classNames(
                      'border-t border-line transition-colors',
                      char === active && 'bg-blue-soft text-blue'
                    )}
                  >
                    <td className="px-2 py-1 text-blue">{show(char)}</td>
                    <td className="px-2 py-1">{count}</td>
                    <td className="px-2 py-1">
                      {step?.codes ? step.codes[char] : '–'}
                    </td>
                    <td className="px-2 py-1 text-right">
                      {step?.codes ? count * step.codes[char].length : '–'}
                    </td>
                  </tr>
                ))}
                {run && (
                  <tr className="border-t border-ink">
                    <td className="label px-2 py-1">Total</td>
                    <td className="px-2 py-1">{run.chars.length}</td>
                    <td />
                    <td className="px-2 py-1 text-right">
                      {step.codes ? run.packed : '–'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </Section>

          <Section title="Output" className="flex-1">
            {step?.encoded ? (
              <div className="flex flex-col gap-4">
                <p className="break-words font-mono text-sm leading-6">
                  {run.chars.map((char, i) => (
                    <span
                      key={i}
                      onMouseEnter={() => setHovered(char)}
                      onMouseLeave={() => setHovered(null)}
                      className={classNames(
                        'cursor-default transition-colors',
                        (decoding ? i === decode.i : char === active) &&
                          'bg-blue-soft text-blue',
                        decoding && i > decode.i && 'text-muted'
                      )}
                    >
                      {run.codes[char]}{' '}
                    </span>
                  ))}
                </p>
                {decode && (
                  <div>
                    <p className="label mb-1">Decoded</p>
                    <p className="whitespace-pre-wrap break-words font-mono text-sm leading-6">
                      {run.chars.slice(0, written).join('')}
                      {decoding && (
                        <span className="ml-px inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-blue" />
                      )}
                    </p>
                  </div>
                )}
                <div className="flex flex-col gap-2">
                  <Bar
                    label="8 bits each"
                    bits={run.plain}
                    max={run.plain}
                    className="bg-muted opacity-40"
                  />
                  <Bar
                    label="Huffman"
                    bits={run.packed}
                    max={run.plain}
                    className="bg-blue"
                  />
                </div>
                <p className="text-sm text-muted">
                  {(run.packed / run.chars.length).toFixed(2)} bits per
                  character on average. No code can beat{' '}
                  {run.entropy.toFixed(2)} for these counts: that limit is the
                  text&apos;s entropy.
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted">
                The encoded bits appear once the tree is finished.
              </p>
            )}
          </Section>
        </aside>
      </div>

      <div className="flex h-16 shrink-0 items-center justify-end gap-3 border-t border-line px-5">
        <Button
          disabled={!run || index === 0 || playing}
          onClick={() => go(-1)}
        >
          Back
        </Button>
        {last ? (
          <>
            <Button onClick={() => choose(text)}>Start over</Button>
            <Button
              variant="solid"
              disabled={decoding}
              onClick={() => setDecode({ i: 0, bit: 0 })}
            >
              Decode
            </Button>
          </>
        ) : (
          <>
            <Button disabled={!run} onClick={() => setPlaying(p => !p)}>
              {playing ? 'Pause' : 'Play'}
            </Button>
            <Button
              variant="solid"
              disabled={!run || playing}
              onClick={() => go(1)}
            >
              Next
            </Button>
          </>
        )}
      </div>
    </>
  );
};

export default HuffmanCodingPage;
