import { useState } from 'react';
import classNames from 'classnames';

import Button from '%/components/button';

const P = 23;
const G = 5;

const modPow = (base, exp, mod) => {
  let result = 1;
  for (let i = 0; i < exp; i++) result = (result * base) % mod;
  return result;
};

const pickSecret = () => 2 + Math.floor(Math.random() * 20);

const createExchange = () => {
  const a = pickSecret();
  const b = pickSecret();
  const A = modPow(G, a, P);
  const B = modPow(G, b, P);
  return { a, b, A, B, key: modPow(B, a, P) };
};

const Pow = ({ base, exp }) => (
  <>
    {base}
    <sup>{exp}</sup> mod {P}
  </>
);

const steps = [
  {
    title: 'Pick a secret',
    text: () => (
      <>
        Alice and Bob want a shared key, but every message they send goes
        through a channel Eve can read. Each picks a secret number that will
        never leave their side.
      </>
    ),
  },
  {
    title: 'Agree on the public numbers',
    text: () => (
      <>
        In the open, they agree on a prime p = {P} and a base g = {G}. Eve sees
        these too.
      </>
    ),
  },
  {
    title: 'Mix in the secret',
    text: ({ a, b, A, B }) => (
      <>
        Each raises g to their secret, modulo p. Alice gets{' '}
        <Pow base={G} exp={a} /> = {A}, Bob gets <Pow base={G} exp={b} /> = {B}.
        The result hides the secret the way mixed paint hides its colours.
      </>
    ),
  },
  {
    title: 'Swap the mixes',
    text: ({ A, B }) => (
      <>
        They send {A} and {B} across the channel. Eve now knows p, g, {A} and{' '}
        {B}, but not a or b.
      </>
    ),
  },
  {
    title: 'Mix again, get the same key',
    text: ({ a, b, A, B, key }) => (
      <>
        Each raises what they received to their own secret. Alice:{' '}
        <Pow base={B} exp={a} /> = {key}. Bob: <Pow base={A} exp={b} /> = {key}.
        Both computed g<sup>ab</sup> mod p, and neither secret was ever sent.
      </>
    ),
  },
  {
    title: "Eve's problem",
    text: ({ a, A }) => (
      <>
        To get the key Eve needs a secret, and getting a back from {A} means
        trying powers of {G} one by one until one lands on {A}. Here that takes
        her {a} tries, and the key is hers. Real exchanges use a prime around
        600 digits long, where trying them all would take longer than the age of
        the universe.
      </>
    ),
  },
];

const Row = ({ label, value, isNew, strong }) => (
  <div
    className={classNames(
      'flex items-baseline justify-between gap-4 border-b border-dashed border-line px-1 py-1.5 transition-colors',
      isNew && 'bg-blue-soft',
      strong && 'text-blue'
    )}
  >
    <dt className={strong ? 'text-blue' : 'text-muted'}>{label}</dt>
    <dd className="font-mono text-sm">{value}</dd>
  </div>
);

const Card = ({ name, color, className, children }) => (
  <section className={classNames('flex flex-col', className)}>
    <h2 className="label mb-3" style={{ color }}>
      [ {name} ]
    </h2>
    <dl className="border bg-paper p-4" style={{ borderColor: color }}>
      {children}
    </dl>
  </section>
);

const Agent = ({ name, color, step, secret, own, other, shared }) => (
  <Card name={name} color={color} className="lg:self-start">
    <Row label="Secret" value={secret} isNew={step === 0} />
    {step >= 1 && (
      <Row label="Public p, g" value={`${P}, ${G}`} isNew={step === 1} />
    )}
    {step >= 2 && (
      <Row
        label={<Pow base="g" exp={secret} />}
        value={own}
        isNew={step === 2}
      />
    )}
    {step >= 3 && <Row label="Received" value={other} isNew={step === 3} />}
    {step >= 4 && (
      <Row
        label={<Pow base={other} exp={secret} />}
        value={shared}
        isNew={step === 4}
        strong
      />
    )}
  </Card>
);

const Message = ({ children, direction }) => (
  <div className="flex flex-col gap-1">
    <p className="text-center font-mono text-xs text-muted">{children}</p>
    <div className="relative h-px bg-muted">
      {direction !== 'left' && (
        <span className="absolute -top-[4px] right-0 border-y-[4.5px] border-l-[8px] border-y-transparent border-l-muted" />
      )}
      {direction !== 'right' && (
        <span className="absolute -top-[4px] left-0 border-y-[4.5px] border-r-[8px] border-y-transparent border-r-muted" />
      )}
    </div>
  </div>
);

const BruteForce = ({ a }) => (
  <div className="mt-4">
    <h3 className="label mb-2">
      Trying {G}
      <sup>x</sup> mod {P}
    </h3>
    <ol className="grid grid-cols-6 gap-1 font-mono text-xs">
      {Array.from({ length: P - 1 }, (_, i) => i + 1).map(x => (
        <li
          key={x}
          className={classNames(
            'border px-1 py-0.5 text-center',
            x === a
              ? 'border-blue bg-blue text-paper'
              : x < a
                ? 'border-line text-ink'
                : 'text-muted/50 border-line'
          )}
        >
          <span className="opacity-60">{x}→</span>
          {modPow(G, x, P)}
        </li>
      ))}
    </ol>
  </div>
);

const DiffieHellman = () => {
  const [exchange, setExchange] = useState(createExchange);
  const [step, setStep] = useState(0);
  const { a, b, A, B, key } = exchange;
  const last = step === steps.length - 1;

  const next = () => {
    if (!last) return setStep(step + 1);
    setExchange(createExchange());
    setStep(0);
  };

  return (
    <>
      <div className="shrink-0 border-b border-line bg-paper px-5 py-4">
        <p className="label mb-1">
          Step {step + 1} of {steps.length} · {steps[step].title}
        </p>
        <p className="max-w-3xl text-sm leading-relaxed sm:text-base">
          {steps[step].text(exchange)}
        </p>
      </div>

      <div className="grid-paper flex min-h-0 flex-1 overflow-auto p-5 md:p-8">
        <div className="m-auto grid w-full max-w-5xl gap-6 lg:grid-cols-[1fr_1.4fr_1fr]">
          <Agent
            name="Alice"
            color="var(--warm)"
            step={step}
            secret={a}
            own={A}
            other={B}
            shared={key}
          />

          <section className="flex flex-col gap-5">
            <div className="flex flex-col gap-4 border-x border-dashed border-line px-4">
              <h2 className="label text-center">[ Public channel ]</h2>
              {step >= 1 && (
                <Message>
                  p = {P}, g = {G}
                </Message>
              )}
              {step >= 3 && (
                <Message direction="right">Alice sends {A}</Message>
              )}
              {step >= 3 && <Message direction="left">Bob sends {B}</Message>}
            </div>

            <Card name="Eve listening" color="var(--muted)">
              <Row label="p, g" value={step >= 1 ? `${P}, ${G}` : '–'} />
              <Row label="From Alice" value={step >= 3 ? A : '–'} />
              <Row label="From Bob" value={step >= 3 ? B : '–'} />
              <Row
                label="Key"
                value={last ? key : '?'}
                isNew={last}
                strong={last}
              />
              {last && <BruteForce a={a} />}
            </Card>
          </section>

          <Agent
            name="Bob"
            color="var(--blue)"
            step={step}
            secret={b}
            own={B}
            other={A}
            shared={key}
          />
        </div>
      </div>

      <div className="flex h-16 shrink-0 items-center justify-end gap-3 border-t border-line px-5">
        <Button onClick={() => setStep(step - 1)} disabled={step === 0}>
          Back
        </Button>
        <Button variant="solid" onClick={next}>
          {last ? 'Start over' : 'Next step'}
        </Button>
      </div>
    </>
  );
};

export default DiffieHellman;
