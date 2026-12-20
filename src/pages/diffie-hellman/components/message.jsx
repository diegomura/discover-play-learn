import Arrow from './arrow';

// eslint-disable-next-line react-refresh/only-export-components
export const COLORS = {
  channel: 'var(--muted)',
  alice: 'var(--warm)',
  bob: 'var(--blue)',
};

const Message = ({ from, message }) => {
  const color = COLORS[from];
  const { type, value } = message;

  let text;
  if (type === 'public_parameters') {
    text = `public parameters · p=${value.prime}, g=${value.rootModulo}`;
  } else if (type === 'partial_secret') {
    text = `partial secret · ${value}`;
  }

  return (
    <div className="flex w-full flex-col items-center gap-1.5">
      <p className="font-mono text-xs" style={{ color }}>
        {text}
      </p>

      <Arrow
        left={from === 'channel' || from === 'bob'}
        right={from === 'channel' || from === 'alice'}
        color={color}
      />
    </div>
  );
};

export default Message;
