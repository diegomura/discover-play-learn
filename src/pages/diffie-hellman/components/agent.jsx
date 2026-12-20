import { useEffect, useState } from 'react';
import { capitalize } from 'lodash';

import { COLORS } from './message';

const Row = ({ label, value }) => (
  <div className="flex justify-between gap-4 border-b border-dashed border-line py-1.5">
    <dt className="text-muted">{label}</dt>
    <dd className="font-mono text-sm">{value ?? '–'}</dd>
  </div>
);

const Group = ({ title, children }) => (
  <dl className="mb-4">
    <h3 className="label mb-1">{title}</h3>
    {children}
  </dl>
);

const Agent = ({ agent, hidden }) => {
  const [state, setState] = useState({});

  useEffect(() => agent.observe(setState), [agent]);

  return (
    <div className="flex flex-col md:w-64">
      <h2 className="label mb-3" style={{ color: COLORS[agent.name] }}>
        [ {capitalize(agent.name)} ]
      </h2>

      <div
        className="flex-1 border bg-paper p-4 transition-[filter] duration-300"
        style={{
          borderColor: COLORS[agent.name],
          filter: hidden ? 'blur(5px)' : '',
        }}
      >
        <Group title="Initial state">
          <Row label="Secret" value={state.secret} />
        </Group>

        {state.prime && (
          <Group title="Public parameters">
            <Row label="Prime" value={state.prime} />
            <Row label="Root modulo" value={state.rootModulo} />
          </Group>
        )}

        {state.ownPartialSecret && (
          <Group title="Partial secrets">
            <Row label="Own" value={state.ownPartialSecret} />
            <Row label="Other" value={state.otherPartialSecret} />
          </Group>
        )}

        {state.sharedKey && (
          <div className="mt-2 flex justify-between bg-blue-soft px-2 py-2 text-blue">
            <span className="label text-blue">Shared key</span>
            <span className="font-mono">{state.sharedKey}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default Agent;
