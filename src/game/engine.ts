/**
 * The level in the header: a runner crosses the tops of the letters of a name.
 * No DOM and no canvas here, so the rules can be tested on their own.
 * Distances are in pixels, with y growing downwards; `unit` is the runner's height.
 */
export interface Platform { x0: number; x1: number; y: number }
export interface Row { platforms: Platform[]; floor: number }
export interface Token { id: string; row: number; x: number; y: number; taken: boolean }
export interface World { width: number; unit: number; rows: Row[]; tokens: Token[] }
export interface Runner { x: number; y: number; vy: number; row: number; grounded: boolean; airJumps: number }
export interface Game {
  world: World;
  runner: Runner;
  /** Before the visitor plays, the runner picks up this many tokens by itself. */
  autopilot: number;
}

const SPEED = 3.3;
const GRAVITY = 26;
const JUMP = Math.sqrt(2 * GRAVITY * 1.9);
const STEP = 1 / 120;
export const TOKEN_HEIGHT = 2.1;

export function createGame(world: World, autopilot = 0): Game {
  const runner: Runner = { x: 0, y: 0, vy: 0, row: 0, grounded: true, airJumps: 1 };
  enterRow(world, runner, 0);
  return { world, runner, autopilot };
}

export function floorAt(row: Row, x: number): number {
  return row.platforms.find((p) => x >= p.x0 && x < p.x1)?.y ?? row.floor;
}

/** One jump from the ground and one more in the air. */
export function jump({ world, runner }: Game): boolean {
  if (!runner.grounded && runner.airJumps === 0) return false;
  if (!runner.grounded) runner.airJumps -= 1;
  launch(runner, JUMP * world.unit);
  return true;
}

/** Advances the game and returns the tokens picked up on the way. */
export function advance(game: Game, seconds: number): Token[] {
  const taken: Token[] = [];
  // A tab that comes back from the background must not teleport the runner.
  for (let left = Math.min(seconds, 0.1); left > 0; left -= STEP) taken.push(...tick(game, Math.min(left, STEP)));
  return taken;
}

function tick(game: Game, dt: number): Token[] {
  const { world, runner } = game;
  const { unit } = world;
  const row = world.rows[runner.row]!;

  if (runner.grounded) hopObstacle(world, runner, row);
  if (runner.grounded && game.autopilot > 0) chaseToken(game);

  const ahead = runner.x + SPEED * unit * dt;
  const wall = floorAt(row, ahead);
  if (runner.y > wall + 1) {
    const rise = runner.y - wall + unit * 0.2;
    const climbSpeed = Math.sqrt(2 * GRAVITY * unit * rise);
    // A badly timed jump hits the side of a letter:
    // climb it instead of getting stuck.
    if (runner.vy >= 0) launch(runner, climbSpeed);
  } else {
    runner.x = ahead;
  }

  runner.vy += GRAVITY * unit * dt;
  runner.y += runner.vy * dt;
  const floor = floorAt(row, runner.x);
  if (runner.vy >= 0 && runner.y >= floor) {
    Object.assign(runner, { y: floor, vy: 0, grounded: true, airJumps: 1 });
  } else {
    runner.grounded = false;
  }

  if (runner.x > world.width + unit) enterRow(world, runner, (runner.row + 1) % world.rows.length);
  return pickUp(game);
}

/** Jumps by itself over gaps and up to taller letters; tokens are left to the visitor. */
function hopObstacle({ unit }: World, runner: Runner, row: Row): void {
  const next = row.platforms.find((p) => p.x0 > runner.x);
  if (!next) return;
  const current = row.platforms.find((p) => runner.x >= p.x0 && runner.x < p.x1);
  const gap = next.x0 - (current?.x1 ?? runner.x);
  const rise = runner.y - next.y;
  const edge = gap > 1 ? (current?.x1 ?? next.x0) : next.x0;
  if ((rise <= 1 && gap <= 1) || edge - runner.x > unit * 0.75) return;
  const time = (next.x0 - runner.x + unit * 0.25) / (SPEED * unit);
  launch(runner, (rise + unit * 0.2) / time + (GRAVITY * unit * time) / 2);
}

function chaseToken(game: Game): void {
  const { world, runner } = game;
  const lead = (SPEED * world.unit * JUMP) / GRAVITY;
  const target = world.tokens.find((t) => !t.taken && t.row === runner.row && t.x > runner.x);
  if (target && target.x - runner.x <= lead) jump(game);
}

function pickUp(game: Game): Token[] {
  const { world, runner } = game;
  const reach = world.unit * 0.75;
  const body = runner.y - world.unit / 2;
  const found = world.tokens.filter(
    (t) => !t.taken && t.row === runner.row && Math.hypot(t.x - runner.x, t.y - body) < reach,
  );
  for (const token of found) token.taken = true;
  if (game.autopilot > 0) game.autopilot = Math.max(0, game.autopilot - found.length);
  return found;
}

function enterRow(world: World, runner: Runner, row: number): void {
  const first = world.rows[row]?.platforms[0];
  Object.assign(runner, { row, x: -world.unit, y: first?.y ?? 0, vy: 0, grounded: true, airJumps: 1 });
}

function launch(runner: Runner, speed: number): void {
  runner.vy = -speed;
  runner.grounded = false;
}
