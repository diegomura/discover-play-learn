export const DT = 0.001;
const SOFTENING = 0.01;

export const SCENARIOS = {
  chaos: {
    label: 'Chaos',
    caption:
      'Three equal masses with no special arrangement. They swing around each other without ever repeating, and sooner or later one usually gets flung out.',
    bodies: [
      { m: 1, p: [1, 0, 0.1], v: [0, 0.35, 0] },
      { m: 1, p: [-1, 0, -0.1], v: [0, -0.5, 0] },
      { m: 1, p: [0, 0.2, -0.9], v: [0.1, 0.15, 0.2] },
    ],
  },
  eight: {
    label: 'Figure eight',
    caption:
      'Found by computer in 1993: three equal masses chasing each other along one figure-eight path. It repeats forever, but only when every number is exactly right.',
    bodies: [
      {
        m: 1,
        p: [0.97000436, -0.24308753, 0],
        v: [0.466203685, 0.43236573, 0],
      },
      {
        m: 1,
        p: [-0.97000436, 0.24308753, 0],
        v: [0.466203685, 0.43236573, 0],
      },
      { m: 1, p: [0, 0, 0], v: [-0.93240737, -0.86473146, 0] },
    ],
  },
  planets: {
    label: 'Sun, planet, moon',
    caption:
      'One heavy body and two light ones. The heavy one dominates, so it behaves almost like two separate two-body problems. That is why our solar system is predictable.',
    bodies: [
      { m: 1, p: [0, 0, 0], v: [0, 0, 0] },
      { m: 0.03, p: [1, 0, 0], v: [0, 1, 0] },
      { m: 0.0005, p: [1.1, 0, 0], v: [0, 1 + Math.sqrt(0.03 / 0.1), 0] },
    ],
  },
  triangle: {
    label: 'Triangle',
    caption:
      'Lagrange’s solution from 1772: three equal masses on the corners of a triangle that spins without changing shape. With equal masses it’s unstable, so the tiniest error grows until it falls apart.',
    bodies: [0, 1, 2].map(i => {
      const a = (i * 2 * Math.PI) / 3;
      const speed = Math.sqrt(1 / Math.sqrt(3));
      return {
        m: 1,
        p: [Math.cos(a) + (i === 0 ? 1e-5 : 0), Math.sin(a), 0],
        v: [-Math.sin(a) * speed, Math.cos(a) * speed, 0],
      };
    }),
  },
};

// Removing the overall drift keeps the group in view without moving anything you placed
const still = bodies => {
  const total = bodies.reduce((sum, b) => sum + b.m, 0);
  const v = [0, 1, 2].map(
    k => bodies.reduce((s, b) => s + b.m * b.v[k], 0) / total
  );
  return bodies.map(b => ({
    m: b.m,
    p: [...b.p],
    v: b.v.map((x, k) => x - v[k]),
  }));
};

const accelerations = bodies =>
  bodies.map((a, i) => {
    const acc = [0, 0, 0];
    bodies.forEach((b, j) => {
      if (i === j) return;
      const d = [b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]];
      const r2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 + SOFTENING ** 2;
      const f = b.m / (r2 * Math.sqrt(r2));
      for (let k = 0; k < 3; k++) acc[k] += f * d[k];
    });
    return acc;
  });

export const createSystem = (bodies, nudge = 0) => {
  const state = still(bodies);
  state[0].p[0] += nudge;
  return { bodies: state, acc: accelerations(state), t: 0 };
};

const closest = bodies => {
  let min = Infinity;
  bodies.forEach((a, i) => {
    for (let j = i + 1; j < bodies.length; j++) {
      const b = bodies[j];
      min = Math.min(
        min,
        Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2])
      );
    }
  });
  return min;
};

// Velocity Verlet keeps energy from drifting, unlike the plain Euler step it replaces
const step = (system, dt) => {
  const { bodies, acc } = system;
  bodies.forEach((b, i) => {
    for (let k = 0; k < 3; k++) {
      b.v[k] += 0.5 * dt * acc[i][k];
      b.p[k] += dt * b.v[k];
    }
  });
  system.acc = accelerations(bodies);
  bodies.forEach((b, i) => {
    for (let k = 0; k < 3; k++) b.v[k] += 0.5 * dt * system.acc[i][k];
  });
  system.t += dt;
};

// Close passes need much smaller steps, or the bodies pick up energy and fly apart
export const advance = (system, time) => {
  const end = system.t + time;
  while (system.t < end - 1e-12) {
    const scale = Math.min(
      1,
      Math.max(0.005, (closest(system.bodies) / 0.3) ** 1.5)
    );
    step(system, Math.min(DT * scale, end - system.t));
  }
};

export const energy = ({ bodies }) => {
  let e = 0;
  bodies.forEach((a, i) => {
    e += 0.5 * a.m * (a.v[0] ** 2 + a.v[1] ** 2 + a.v[2] ** 2);
    for (let j = i + 1; j < bodies.length; j++) {
      const b = bodies[j];
      e -=
        (a.m * b.m) /
        Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2]);
    }
  });
  return e;
};

export const gap = (a, b) =>
  Math.max(
    ...a.bodies.map((body, i) =>
      Math.hypot(...body.p.map((x, k) => x - b.bodies[i].p[k]))
    )
  );

export const centre = ({ bodies }) => {
  const total = bodies.reduce((sum, b) => sum + b.m, 0);
  return [0, 1, 2].map(
    k => bodies.reduce((s, b) => s + b.m * b.p[k], 0) / total
  );
};
