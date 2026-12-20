import MLP from '#/neural-networks/engine/mlp';
import { createGradient } from '#/neural-networks/render/colors';
import Button from '%/components/button';

import Loss from './components/loss';
import NeuralNetwork from './components/neural-network';
import ScatteredChart from './components/scattered-chart';

const mlp = new MLP({ nin: 2, nouts: [3, 4, 1] });

const trainingData = [
  // top-left
  { value: [-1, 1], expected: -1 },
  { value: [-1, 9], expected: -1 },
  { value: [-2, 5], expected: -1 },
  { value: [-3, 7], expected: -1 },
  { value: [-4, 6], expected: -1 },
  { value: [-6, 8], expected: -1 },
  { value: [-7, 9], expected: -1 },
  { value: [-8, 6], expected: -1 },
  { value: [-9, 4], expected: -1 },
  { value: [-10, 3], expected: -1 },
  { value: [-6, 10], expected: -1 },
  { value: [-7, 12], expected: -1 },
  // top-right
  { value: [1, 1], expected: 1 },
  { value: [1, 9], expected: 1 },
  { value: [2, 5], expected: 1 },
  { value: [3, 7], expected: 1 },
  { value: [4, 6], expected: 1 },
  { value: [6, 8], expected: 1 },
  { value: [7, 9], expected: 1 },
  { value: [8, 6], expected: 1 },
  { value: [9, 4], expected: 1 },
  { value: [10, 3], expected: 1 },
  { value: [6, 10], expected: 1 },
  { value: [7, 12], expected: 1 },
  // bottom-left
  { value: [-1, -1], expected: 1 },
  { value: [-1, -9], expected: 1 },
  { value: [-2, -5], expected: 1 },
  { value: [-3, -7], expected: 1 },
  { value: [-4, -6], expected: 1 },
  { value: [-6, -8], expected: 1 },
  { value: [-7, -9], expected: 1 },
  { value: [-8, -6], expected: 1 },
  { value: [-9, -4], expected: 1 },
  { value: [-10, -3], expected: 1 },
  { value: [-6, -10], expected: 1 },
  { value: [-7, -12], expected: 1 },
  // bottom-right
  { value: [1, -1], expected: -1 },
  { value: [1, -9], expected: -1 },
  { value: [2, -5], expected: -1 },
  { value: [3, -7], expected: -1 },
  { value: [4, -6], expected: -1 },
  { value: [6, -8], expected: -1 },
  { value: [7, -9], expected: -1 },
  { value: [8, -6], expected: -1 },
  { value: [9, -4], expected: -1 },
  { value: [10, -3], expected: -1 },
  { value: [6, -10], expected: -1 },
  { value: [7, -12], expected: -1 },
];

const data = trainingData.map(({ value }) => value);
const expected = trainingData.map(({ expected }) => expected);

const gradient = createGradient({
  steps: ['#F2622E', '#F2622E', '#F4F4F6', '#2348FF', '#2348FF'],
  range: [-3, 3],
});

const resolution = 0.4;
const xAxis = [-10, 10];
const yAxis = [-10, 10];
const testData = [];

for (let x = xAxis[0] - 1; x <= xAxis[1] + 1; x += resolution) {
  for (let y = yAxis[0] - 1; y <= yAxis[1] + 1; y += resolution) {
    testData.push({ x, y });
  }
}

const NeuralNetworks = () => {
  const handleTrain = () => {
    let currentPass = 0;

    const { next } = mlp.train({ data, expected });

    const loop = () => {
      currentPass++;

      next();

      const step = Math.max(1, Math.abs(currentPass / 3));

      if (currentPass % step === 0) {
        testData.forEach(point => {
          const pred = mlp.call([point.x, point.y]);
          const color = gradient.get(pred.data);

          point.color = color;
        });
      }

      if (currentPass <= 400) {
        requestAnimationFrame(loop);
      }
    };

    requestAnimationFrame(loop);
  };

  return (
    <>
      <div className="grid-paper flex min-h-0 flex-1 items-center justify-center gap-10 p-8">
        <NeuralNetwork w="min(60vw, 900px)" mlp={mlp} gradient={gradient} />

        <ScatteredChart
          w="min(25vw, 60vh)"
          h="min(25vw, 60vh)"
          xAxis={xAxis}
          yAxis={yAxis}
          resolution={resolution}
          points={testData}
          trainingData={trainingData}
        />
      </div>

      <div className="flex h-16 shrink-0 items-center justify-end gap-5 border-t border-line px-5">
        <Loss value={mlp.loss} />

        <Button variant="solid" onClick={handleTrain}>
          Train
        </Button>
      </div>
    </>
  );
};

export default NeuralNetworks;
