## What's on the page

- Three bodies pull on each other with gravity. The lines behind them are where they've been over the last few seconds.
- Pick a scenario at the top. Chaos is a random-looking start; the other three are special starts that stay orderly.
- Twin adds a faint copy of the system with one body moved by 0.00001. Twin gap is how far apart the two copies have drifted.
- Pick a body to change its mass, or drag one in the scene to change where it starts. Either restarts the run.
- Keep centred keeps the camera on the group's centre of mass. Drag the scene to orbit, scroll to zoom.

## The problem

- Newton solved two bodies in 1687: each one follows a neat ellipse, forever, and there's a formula for where it will be at any time.
- Add a third body and that formula is gone. In 1887 Bruns and Poincaré showed there's no general formula of the usual kind for three bodies.
- The bodies still follow exact rules. The trouble is that the rules don't add up to a shortcut, so the only way to know where they'll be is to work it out step by step.

## Chaos

- Chaotic doesn't mean random. Run the same start twice and you get the same result.
- It means sensitive: the smallest difference in the start grows exponentially. That's what Twin shows. In the Chaos scenario a shift of 0.00001 becomes a completely different system after about 15 time units.
- Real measurements always have some error, so for chaotic systems long-term prediction is impossible in practice, even with perfect physics.

## Special solutions

- Some starts repeat forever. Euler (1767) and Lagrange (1772) found the first ones: three bodies in a line, or on the corners of a spinning triangle.
- The figure eight was found by computer in 1993 by Moore, and proved to exist in 2000 by Chenciner and Montgomery. It's stable: nudge it and it stays close to the eight.
- The triangle with equal masses is not stable. It's only kept for a while because the starting numbers are almost exact. Lagrange's triangle is stable only when one body is much heavier than the other two, like the Sun, Jupiter and the Trojan asteroids.
- A heavy body with two light ones behaves almost like separate two-body problems. That's why the solar system can be predicted for millions of years.

## How it's simulated

- Every step works out the pull of each body on the others (mass divided by distance squared), then moves them a tiny amount of time forward.
- It uses velocity Verlet steps, which keep the total energy from slowly drifting the way simpler methods do.
- When two bodies pass close, the steps get much smaller, because that's where the forces change fastest.
- Units are chosen so that the gravitational constant is 1. One time unit is about one second at 1× speed.
