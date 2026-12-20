import { useEffect, useState } from 'react';

const Loss = ({ value }) => {
  const [data, setData] = useState(value.data);

  useEffect(() => {
    const handleLossChange = loss => setData(loss);
    value.addListener('update', handleLossChange);
    return () => value.removeListener('update', handleLossChange);
  }, [setData, value]);

  return (
    <p className="font-mono text-sm">
      <span className="label mr-2">Loss</span>
      {Number(data).toFixed(5)}
    </p>
  );
};

export default Loss;
