function HuffmanTable({ rows, onRowHover }) {
  return (
    <table className="w-full font-mono text-sm">
      <tbody>
        {rows?.map(({ label, path }) => (
          <tr
            key={label}
            onMouseEnter={() => onRowHover({ label, path })}
            onMouseLeave={() => onRowHover(null)}
            className="w-full border-b border-line transition-colors hover:bg-blue-soft hover:text-blue"
          >
            <td className="w-1/2 px-2 py-1">{label}</td>
            <td className="w-1/2 px-2 py-1">{path}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default HuffmanTable;
