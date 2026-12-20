function EncodedData({ data = [], onHover }) {
  return (
    <p className="w-full break-words font-mono text-sm leading-6">
      {data.map((entry, i) => {
        return (
          <span
            key={i}
            onMouseEnter={() => onHover(i)}
            onMouseLeave={() => onHover(null)}
            className="cursor-default transition-colors hover:bg-blue-soft hover:text-blue"
          >
            {entry}{' '}
          </span>
        );
      })}
    </p>
  );
}

export default EncodedData;
