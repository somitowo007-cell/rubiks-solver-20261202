// Rubik's Cube solver for rubiks-cube-solver-01: Kociemba two-phase with an
// improvement search. The cubie model and two-phase core are the kit's
// MIT-licensed reference (vendor/, derived from cubejs 1.3.2); this driver
// is mine. For every cube it searches twice -- the cube as given and its
// inverse (whose solution, reversed and inverted, solves the original) --
// with a fixed node budget each, keeps the shorter verified solution, and
// squeezes out any redundant same-face neighbours. Budgets are counted in
// search nodes, never by the clock, so two runs answer byte for byte alike.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './vendor/cube.mjs';
import { initTables, solve } from './vendor/twophase.mjs';

const NODE_BUDGET = 8_000_000; // search nodes per solve() call
const MAX_LEN = 22; // half-turn metric cap the search works under

/** The inverse cube: the state that undoes `c`. */
function invertCube(c) {
  const inv = new Cube();
  for (let i = 0; i < 8; i++) {
    inv.cp[c.cp[i]] = i;
    inv.co[c.cp[i]] = (3 - c.co[i]) % 3;
  }
  for (let i = 0; i < 12; i++) {
    inv.ep[c.ep[i]] = i;
    inv.eo[c.ep[i]] = c.eo[i];
  }
  return inv;
}

/** Move number m inverted: quarter turns swap, half turns stay. */
const invertMove = (m) => {
  const face = (m / 3) | 0;
  const power = m % 3;
  return face * 3 + (power === 1 ? 1 : 2 - power);
};

/** Merge neighbouring turns of one face (U U -> U2, U U' -> nothing, ...). */
function squeeze(moves) {
  const out = [];
  for (const m of moves) {
    const face = (m / 3) | 0;
    const power = (m % 3) + 1; // quarter turns: 1, 2, 3
    const last = out[out.length - 1];
    if (last !== undefined && ((last / 3) | 0) === face) {
      const total = ((last % 3) + 1 + power) % 4;
      out.pop();
      if (total !== 0) out.push(face * 3 + (total - 1));
    } else {
      out.push(m);
    }
  }
  return out;
}

/** Does `moves` solve `cube`? Checked on a clone, never trusted blindly. */
const solves = (cube, moves) => moves !== null && cube.clone().apply(moves).isSolved();

function bestSolution(cube) {
  let best = null;
  const consider = (moves) => {
    if (moves === null) return;
    const squeezed = squeeze(moves);
    if (solves(cube, squeezed) && (best === null || squeezed.length < best.length)) {
      best = squeezed;
    }
  };
  // Safety first: the plain first solution, always there if search runs dry.
  consider(solve(cube, { maxLength: MAX_LEN, first: true }).moves);
  // Improvement search on the cube as given.
  consider(solve(cube, { maxLength: MAX_LEN, nodes: NODE_BUDGET }).moves);
  // The same search on the inverse cube, mapped back.
  const inv = solve(invertCube(cube), { maxLength: MAX_LEN, nodes: NODE_BUDGET }).moves;
  if (inv !== null) consider(inv.slice().reverse().map(invertMove));
  return best ?? [];
}

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const moves = bestSolution(cube);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
