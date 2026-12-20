const Head = ({ side, color }) => (
  <span
    className="absolute top-1/2 h-0 w-0 -translate-y-1/2 border-y-[5px] border-y-transparent"
    style={{
      [side]: 0,
      [side === 'left' ? 'borderRight' : 'borderLeft']: `9px solid ${color}`,
    }}
  />
);

const Arrow = ({ left, right, color }) => (
  <div className="relative h-3 w-full">
    <div
      className="absolute top-1/2 h-px -translate-y-1/2"
      style={{ left: left ? 8 : 0, right: right ? 8 : 0, background: color }}
    />
    {left && <Head side="left" color={color} />}
    {right && <Head side="right" color={color} />}
  </div>
);

export default Arrow;
