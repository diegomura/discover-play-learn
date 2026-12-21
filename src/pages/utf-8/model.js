export const PRESETS = ['d1£ठ💩', 'hello', 'café', '日本語', '👍🏽', '🇺🇾'];

export const RANGES = [
  { bytes: 1, from: 0x0, to: 0x7f, payload: 7 },
  { bytes: 2, from: 0x80, to: 0x7ff, payload: 11 },
  { bytes: 3, from: 0x800, to: 0xffff, payload: 16 },
  { bytes: 4, from: 0x10000, to: 0x10ffff, payload: 21 },
];

const TEMPLATES = {
  1: ['0xxxxxxx'],
  2: ['110xxxxx', '10xxxxxx'],
  3: ['1110xxxx', '10xxxxxx', '10xxxxxx'],
  4: ['11110xxx', '10xxxxxx', '10xxxxxx', '10xxxxxx'],
};

export const hex = (n, pad = 2) =>
  n.toString(16).toUpperCase().padStart(pad, '0');

// Using TextEncoder would hide the part this page is about
export const encode = cp => {
  const range = RANGES.find(r => cp <= r.to);
  const payload = cp.toString(2).padStart(range.payload, '0');
  let next = 0;
  const bytes = TEMPLATES[range.bytes].map(template =>
    [...template].map(bit =>
      bit === 'x'
        ? { bit: payload[next++], payload: true }
        : { bit, payload: false }
    )
  );
  return {
    cp,
    range,
    payload,
    bytes,
    values: bytes.map(bits => parseInt(bits.map(b => b.bit).join(''), 2)),
  };
};

export const analyse = text => {
  const chars = Array.from(text, ch => encode(ch.codePointAt(0)));
  const utf8 = chars.flatMap(c => c.values);
  return {
    chars,
    utf8,
    sizes: [
      { label: 'UTF-8', bytes: utf8.length },
      {
        label: 'UTF-16',
        bytes: chars.reduce((s, c) => s + (c.cp > 0xffff ? 4 : 2), 0),
      },
      { label: 'UTF-32', bytes: chars.length * 4 },
    ],
    latin1: new TextDecoder('windows-1252').decode(Uint8Array.from(utf8)),
  };
};
