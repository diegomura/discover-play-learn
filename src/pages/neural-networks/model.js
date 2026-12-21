const quadrants = [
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

const random = (seed => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
})(7);

const between = (min, max) => min + random() * (max - min);

const round = n => Math.round(n * 10) / 10;

const polar = (r, angle) => [
  round(r * Math.cos(angle)),
  round(r * Math.sin(angle)),
];

const circle = Array.from({ length: 48 }, (_, i) =>
  i % 2
    ? { value: polar(between(0.5, 4), between(0, 2 * Math.PI)), expected: 1 }
    : { value: polar(between(7, 10), between(0, 2 * Math.PI)), expected: -1 }
);

const line = Array.from({ length: 48 }, () => {
  const x = between(-10, 10);
  const y = between(-10, 10);
  return { value: [round(x), round(y)], expected: y > 0.6 * x + 1 ? 1 : -1 };
}).filter(({ value: [x, y] }) => Math.abs(y - 0.6 * x - 1) > 1);

const spiral = Array.from({ length: 48 }, (_, i) => {
  const arm = i % 2;
  const t = Math.floor(i / 2) / 24;
  return {
    value: polar(1 + t * 9, t * 2 * Math.PI + arm * Math.PI),
    expected: arm ? -1 : 1,
  };
});

export const datasets = {
  line: { label: 'Line', data: line },
  quadrants: { label: 'Quadrants', data: quadrants },
  circle: { label: 'Circle', data: circle },
  spiral: { label: 'Spiral', data: spiral },
};

export const SCALE = 10;

export const scaled = ([x, y]) => [x / SCALE, y / SCALE];

export const forward = (mlp, input) => {
  const layers = [scaled(input)];
  for (const layer of mlp.layers) {
    const prev = layers[layers.length - 1];
    layers.push(
      layer.neurons.map(neuron =>
        Math.tanh(
          neuron.weights.reduce(
            (sum, weight, i) => sum + weight.data * prev[i],
            neuron.bias.data
          )
        )
      )
    );
  }
  return layers;
};

export const error = (mlp, data) =>
  data.reduce(
    (sum, { value, expected }) =>
      sum + (forward(mlp, value).at(-1)[0] - expected) ** 2,
    0
  ) / data.length;
