import classNames from 'classnames';
import { useMemo, useRef, useState } from 'react';

import SmartText from '%/components/smart-text';

import { PRESETS, analyse, hex } from './model';

const bits = (value, byte, count) => {
  const marker = count === 1 ? 1 : byte === 0 ? count + 1 : 2;
  const all = value.toString(2).padStart(8, '0');
  return [all.slice(0, marker), all.slice(marker)];
};

const offsets = text => {
  let at = 0;
  return Array.from(text, ch => {
    const start = at;
    at += ch.length;
    return [start, at];
  });
};

const Panel = ({ title, className, children }) => (
  <section className={classNames('flex min-h-0 flex-col p-4', className)}>
    <h2 className="label mb-2 text-blue">[ {title} ]</h2>
    <div className="min-h-0 flex-1 overflow-auto">{children}</div>
  </section>
);

const Utf8Encoding = () => {
  const [text, setText] = useState(PRESETS[0]);
  const [selected, setSelected] = useState(null);
  const [version, setVersion] = useState(0);
  const source = useRef();

  const { chars, sizes, latin1 } = useMemo(() => analyse(text), [text]);
  const ranges = useMemo(() => offsets(text), [text]);
  const widest = Math.max(...sizes.map(s => s.bytes), 1);

  const choose = value => {
    setText(value);
    setSelected(null);
    setVersion(v => v + 1);
  };

  const hover = i => {
    setSelected(i);
    source.current?.blurHighlight();
    if (i !== null) source.current?.highlightRange(...ranges[i]);
  };

  const clicked = offset =>
    setSelected(
      ranges.findIndex(([start, end]) => offset >= start && offset < end)
    );

  const lit = i => i === selected;

  return (
    <>
      <div className="shrink-0 border-b border-line bg-paper px-5 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="label mr-1">Text</span>
          {PRESETS.map(preset => (
            <button
              key={preset}
              type="button"
              onClick={() => choose(preset)}
              aria-pressed={preset === text}
              className={
                preset === text
                  ? 'h-8 border border-blue bg-blue px-3 text-sm text-paper'
                  : 'h-8 border border-line bg-paper px-3 text-sm hover:border-blue hover:text-blue'
              }
            >
              {preset}
            </button>
          ))}
        </div>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed sm:text-base">
          Every character has a number, its code point. UTF-8 stores that number
          in 1 to 4 bytes: small numbers, like English letters, take one byte,
          and bigger ones take more. Type in the middle and watch the bytes
          change.
        </p>
      </div>

      <div className="grid-paper flex min-h-0 w-full flex-1 items-center justify-center overflow-auto">
        <SmartText
          key={version}
          ref={source}
          className="mx-5 text-center font-sans text-[clamp(64px,11vw,140px)] font-light leading-none"
          value={text}
          maxLength={20}
          onHovered={clicked}
          onChange={value => {
            setText(value);
            setSelected(null);
          }}
        />
      </div>

      <div className="grid shrink-0 border-t border-line md:h-64 md:grid-cols-3">
        <Panel
          title="Bytes"
          className="border-b border-line md:border-b-0 md:border-r"
        >
          <p className="label mb-1">Hex</p>
          <p className="break-words font-mono text-sm leading-7">
            {chars.map((c, i) => (
              <span
                key={i}
                onMouseEnter={() => hover(i)}
                onMouseLeave={() => hover(null)}
                className={classNames(
                  'cursor-default transition-colors',
                  lit(i) && 'bg-blue-soft text-blue'
                )}
              >
                {c.values.map(v => hex(v)).join(' ')}{' '}
              </span>
            ))}
          </p>
          <p className="label mb-1 mt-3">Binary</p>
          <p className="break-words font-mono text-sm leading-7">
            {chars.map((c, i) => (
              <span
                key={i}
                onMouseEnter={() => hover(i)}
                onMouseLeave={() => hover(null)}
                className={classNames(
                  'cursor-default transition-colors',
                  lit(i) && 'bg-blue-soft text-blue'
                )}
              >
                {c.values.map((v, b) => {
                  const [marker, rest] = bits(v, b, c.values.length);
                  return (
                    <span key={b} className="mr-2 inline-block">
                      <span className="text-muted opacity-60">{marker}</span>
                      {rest}
                    </span>
                  );
                })}
              </span>
            ))}
          </p>
          <p className="mt-2 text-sm text-muted">
            {sizes[0].bytes} bytes for {chars.length} code points.
          </p>
        </Panel>

        <Panel
          title="Size"
          className="border-b border-line md:border-b-0 md:border-r"
        >
          <div className="flex flex-col gap-2">
            {sizes.map(({ label, bytes }, i) => (
              <div
                key={label}
                className="flex items-center gap-3 font-mono text-xs"
              >
                <span className="label w-14 shrink-0">{label}</span>
                <div className="h-3 flex-1">
                  <div
                    className={classNames(
                      'h-full transition-[width] duration-500',
                      i === 0 ? 'bg-blue' : 'bg-muted opacity-40'
                    )}
                    style={{ width: `${(bytes / widest) * 100}%` }}
                  />
                </div>
                <span className="w-16 shrink-0 text-right">{bytes} bytes</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">
            UTF-16 uses 2 bytes for most characters and 4 for emoji. UTF-32
            always uses 4. UTF-8 wins for Latin text; for Chinese or Japanese
            UTF-16 is smaller.
          </p>
        </Panel>

        <Panel title="Read with the wrong encoding">
          <p className="break-words text-lg">{latin1 || ' '}</p>
          <p className="mt-2 text-sm text-muted">
            {latin1 === text
              ? 'Plain ASCII reads the same in old encodings too. That backwards compatibility is a big reason UTF-8 won.'
              : 'The same bytes read as Windows-1252, as older software did. Every extra byte turns into a stray character, the garbled text you see in old emails.'}
          </p>
        </Panel>
      </div>
    </>
  );
};

export default Utf8Encoding;
