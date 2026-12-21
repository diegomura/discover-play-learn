import { INITIAL_TEXT } from './constants';

export const PRESETS = [
  { label: 'she sells sea shells', text: 'she sells sea shells' },
  { label: 'abracadabra', text: 'abracadabra' },
  { label: 'mississippi', text: 'mississippi' },
  {
    label: 'peter piper…',
    text: 'peter piper picked a peck of pickled peppers',
  },
  { label: 'Harry Potter', text: INITIAL_TEXT },
];

export const show = label => (label === ' ' ? '␣' : label);

const name = node =>
  node.label === undefined
    ? `a group (${node.count})`
    : `“${show(node.label)}” (${node.count})`;

const byCount = forest => [...forest].sort((a, b) => a.count - b.count);

export const leaves = node =>
  node.left ? leaves(node.left) + leaves(node.right) : 1;

const depth = node =>
  node.left ? 1 + Math.max(depth(node.left), depth(node.right)) : 1;

export const buildSteps = text => {
  const chars = [...text];
  const counts = new Map();
  for (const char of chars) counts.set(char, (counts.get(char) ?? 0) + 1);

  let id = 0;
  let forest = [...counts].map(([label, count]) => ({
    id: id++,
    label,
    count,
  }));

  const steps = [
    {
      title: 'Count',
      forest,
      caption: `Count how often each character appears: ${chars.length} characters, ${forest.length} different ones.`,
    },
  ];

  forest = byCount(forest);
  steps.push({
    title: 'Sort',
    forest,
    caption: 'Line them up from rarest to most common.',
  });

  while (forest.length > 1) {
    const [a, b, ...rest] = forest;
    const merged = { id: id++, count: a.count + b.count, left: a, right: b };
    forest = [merged, ...rest];
    steps.push({
      title: 'Join',
      forest,
      focus: merged.id,
      caption: `Join the two rarest, ${name(a)} and ${name(b)}, under a new node worth ${merged.count}.`,
    });

    const sorted = byCount(forest);
    if (sorted.some((tree, i) => tree !== forest[i])) {
      forest = sorted;
      steps.push({
        title: 'Sort',
        forest,
        focus: merged.id,
        caption: `Slide the new ${merged.count} along so the line stays sorted from rarest to most common.`,
      });
    }
  }

  const codes = {};
  const walk = (node, path) => {
    if (node.label !== undefined) codes[node.label] = path || '0';
    else {
      walk(node.left, path + '0');
      walk(node.right, path + '1');
    }
  };
  walk(forest[0], '');

  const plain = chars.length * 8;
  const packed = chars.reduce((sum, char) => sum + codes[char].length, 0);

  steps.push({
    title: 'Read codes',
    forest,
    codes,
    caption:
      'Read each code off the tree: 0 for every left turn, 1 for every right turn. Common characters sit near the top, so their codes are short.',
  });

  steps.push({
    title: 'Encode',
    forest,
    codes,
    encoded: true,
    caption: `Swap every character for its code. ${plain} bits become ${packed}, ${Math.round(
      (1 - packed / plain) * 100
    )}% smaller.`,
  });

  const entropy = [...counts.values()].reduce((sum, count) => {
    const p = count / chars.length;
    return sum - p * Math.log2(p);
  }, 0);

  return {
    steps,
    chars,
    counts,
    codes,
    plain,
    packed,
    entropy,
    leaves: counts.size,
    depth: depth(forest[0]),
    root: forest[0],
  };
};

export const W = 56;
export const Y = 66;
export const R = 18;

export const layout = forest => {
  const nodes = [];
  const edges = [];

  const place = (node, x, level) => {
    const point = {
      id: node.id,
      x: x + (leaves(node) * W) / 2,
      y: level * Y + R + 6,
      node,
    };
    nodes.push(point);

    if (node.left) {
      const left = place(node.left, x, level + 1);
      const right = place(node.right, x + leaves(node.left) * W, level + 1);
      edges.push(
        { id: `${node.id}-0`, from: node.id, to: left.id, bit: '0' },
        { id: `${node.id}-1`, from: node.id, to: right.id, bit: '1' }
      );
    }

    return point;
  };

  let x = 0;
  for (const tree of forest) {
    place(tree, x, 0);
    x += leaves(tree) * W;
  }

  return { nodes, edges };
};

export const pathIds = (root, code) => {
  const ids = [root.id];
  let node = root;
  for (const bit of code) {
    node = bit === '0' ? node.left : node.right;
    if (!node) break;
    ids.push(node.id);
  }
  return ids;
};
