import { describe, expect, it } from 'vitest';
import { advance, createGame, floorAt, jump, TOKEN_HEIGHT, type Game, type World } from './engine';

const UNIT = 60;

/** Low letters, a word gap and a tall letter, like «s P» in the name. */
function world(rows = 1): World {
  const row = {
    floor: 300,
    platforms: [
      { x0: -200, x1: 400, y: 200 },
      { x0: 460, x1: 600, y: 160 },
      { x0: 600, x1: 1200, y: 200 },
    ],
  };
  return {
    width: 1000,
    unit: UNIT,
    rows: Array.from({ length: rows }, () => row),
    tokens: [200, 800].map((x, i) => ({ id: `t${i}`, row: 0, x, y: 200 - UNIT * TOKEN_HEIGHT, taken: false })),
  };
}

function run(game: Game, seconds: number, each?: (game: Game, frame: number) => void) {
  const taken = [];
  for (let frame = 0; frame < seconds * 60; frame += 1) {
    each?.(game, frame);
    taken.push(...advance(game, 1 / 60));
  }
  return taken;
}

describe('floorAt', () => {
  it('is the floor between words and the letter top elsewhere', () => {
    const [row] = world().rows;
    expect(floorAt(row!, 430)).toBe(300);
    expect(floorAt(row!, 500)).toBe(160);
  });
});

describe('the runner', () => {
  it('crosses the gap and the tall letter without help', () => {
    const game = createGame(world());
    let lowest = 0;
    run(game, 4, ({ runner }) => { if (runner.x < 1000) lowest = Math.max(lowest, runner.y); });
    expect(lowest).toBeLessThanOrEqual(200);
    expect(game.runner.x).toBeGreaterThan(600);
  });

  it('leaves the tokens to the visitor', () => {
    expect(run(createGame(world()), 12)).toEqual([]);
  });

  it('picks up a token with a jump at the right time', () => {
    const game = createGame(world());
    let jumped = false;
    const taken = run(game, 3, ({ runner }) => {
      if (!jumped && runner.x > 125) jumped = jump(game);
    });
    expect(taken.map((t) => t.id)).toContain('t0');
  });

  it('jumps twice at most before landing', () => {
    const game = createGame(world());
    advance(game, 0.2);
    expect([jump(game), jump(game), jump(game)]).toEqual([true, true, false]);
  });

  it('never gets stuck, however badly the visitor jumps', () => {
    // A fixed sequence, so a failure can be repeated.
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const game = createGame(world(2));
    let last = { x: game.runner.x, row: 0 };
    let still = 0;
    run(game, 120, ({ runner }) => {
      if (random() < 0.08) jump(game);
      still = runner.x === last.x && runner.row === last.row ? still + 1 : 0;
      last = { x: runner.x, row: runner.row };
      expect(still).toBeLessThan(60);
      expect(runner.y).toBeLessThanOrEqual(300);
    });
  });

  it('continues on the next row and then returns to the first', () => {
    const game = createGame(world(2));
    const seen = new Set<number>();
    run(game, 14, ({ runner }) => seen.add(runner.row));
    expect([...seen]).toEqual([0, 1]);
  });
});

describe('autopilot', () => {
  it('stops after the tokens it was allowed', () => {
    const game = createGame(world(), 1);
    expect(run(game, 15)).toHaveLength(1);
    expect(game.autopilot).toBe(0);
  });
});

it('does not teleport after a long pause', () => {
  const game = createGame(world());
  const before = game.runner.x;
  advance(game, 30);
  expect(game.runner.x - before).toBeLessThan(UNIT);
});
