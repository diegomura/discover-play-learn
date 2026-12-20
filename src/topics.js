import {
  Utf8Figure,
  NeuralNetworkFigure,
  ThreeBodyFigure,
  DiffieHellmanFigure,
  HuffmanFigure,
} from './components/figures/figures';

const topics = [
  {
    path: '/utf-8',
    title: 'UTF-8 Encoding',
    blurb:
      'Type anything and watch each character split into the bytes that store it.',
    Figure: Utf8Figure,
  },
  {
    path: '/neural-networks',
    title: 'Neural Networks',
    blurb:
      'A tiny perceptron learning to sort points into quadrants, one weight at a time.',
    Figure: NeuralNetworkFigure,
  },
  {
    path: '/three-body-problem',
    title: 'Three Body Problem',
    blurb:
      'Three equal masses pulling on each other. No closed-form answer, only small steps forward.',
    Figure: ThreeBodyFigure,
  },
  {
    path: '/diffie-hellman',
    title: 'Diffie-Hellman',
    blurb:
      'Two strangers agree on a secret key while everyone listens to the channel.',
    Figure: DiffieHellmanFigure,
  },
  {
    path: '/huffman-coding',
    title: 'Huffman Coding',
    blurb:
      'Build the tree that gives frequent letters short codes, then compress a paragraph with it.',
    Figure: HuffmanFigure,
  },
];

export const figLabel = index => `FIG_${String(index + 1).padStart(3, '0')}`;

export default topics;
