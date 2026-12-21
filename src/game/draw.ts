import type { Game, Token } from './engine';

const INK = '#17130c';
const PINK = '#ff3d7f';

export interface Burst { x: number; y: number; row: number; label: string; age: number }

export function draw(ctx: CanvasRenderingContext2D, game: Game, bursts: Burst[], time: number, labels: Map<string, string>) {
  const { world, runner } = game;
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  for (const token of world.tokens) if (!token.taken) drawToken(ctx, token, world.unit, time, labels.get(token.id) ?? '');
  for (const burst of bursts) drawBurst(ctx, burst, world.unit);
  drawRunner(ctx, runner.x, runner.y, world.unit, runner.grounded ? time : null, runner.vy);
}

function drawToken(ctx: CanvasRenderingContext2D, token: Token, unit: number, time: number, label: string) {
  const r = unit * 0.4;
  const y = token.y + Math.sin(time * 3 + token.x) * unit * 0.06;
  ctx.beginPath();
  ctx.arc(token.x + unit * 0.05, y + unit * 0.06, r, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(token.x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.lineWidth = Math.max(2, unit * 0.05);
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = `700 ${unit * (label.length > 2 ? 0.25 : 0.34)}px "Onest Variable", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, token.x, y + unit * 0.02);
}

function drawBurst(ctx: CanvasRenderingContext2D, burst: Burst, unit: number) {
  const life = burst.age / 0.8;
  ctx.globalAlpha = Math.max(0, 1 - life);
  ctx.strokeStyle = PINK;
  ctx.lineCap = 'round';
  ctx.lineWidth = unit * 0.08;
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    const from = unit * (0.45 + life * 0.5);
    ctx.beginPath();
    ctx.moveTo(burst.x + Math.cos(angle) * from, burst.y + Math.sin(angle) * from);
    ctx.lineTo(burst.x + Math.cos(angle) * (from + unit * 0.18), burst.y + Math.sin(angle) * (from + unit * 0.18));
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** `stride` is the running time, or null while in the air. */
export function drawRunner(ctx: CanvasRenderingContext2D, x: number, feet: number, unit: number, stride: number | null, vy: number) {
  const u = unit;
  const stretch = stride === null ? Math.min(0.1, Math.abs(vy) / (u * 120)) : Math.abs(Math.sin(stride * 13)) * 0.04;
  const swing = stride === null ? 0.75 : Math.sin(stride * 13) * 0.85;
  ctx.save();
  ctx.translate(x, feet);
  ctx.scale(1 - stretch, 1 + stretch);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const limb = (fromX: number, fromY: number, angle: number, length: number, width: number, color: string) => {
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(fromX + Math.sin(angle) * length, fromY + Math.cos(angle) * length);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  };
  // Far arm and leg, backpack, near leg, body, near arm, head: back to front.
  limb(0, -u * 0.5, swing, u * 0.24, u * 0.1, '#9c5d33');
  limb(0, -u * 0.26, -swing, u * 0.2, u * 0.13, '#3a3122');
  ctx.fillStyle = PINK;
  rounded(ctx, -u * 0.3, -u * 0.6, u * 0.22, u * 0.32, u * 0.08);
  limb(0, -u * 0.26, swing, u * 0.2, u * 0.13, INK);
  ctx.fillStyle = '#fff';
  rounded(ctx, -u * 0.16, -u * 0.62, u * 0.32, u * 0.4, u * 0.12);
  ctx.lineWidth = u * 0.035;
  ctx.strokeStyle = INK;
  ctx.stroke();
  limb(0, -u * 0.5, -swing, u * 0.24, u * 0.1, '#c67b45');
  ctx.beginPath();
  ctx.arc(u * 0.03, -u * 0.79, u * 0.19, 0, Math.PI * 2);
  ctx.fillStyle = '#c67b45';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(u * 0.02, -u * 0.82, u * 0.2, Math.PI * 0.92, Math.PI * 1.98);
  ctx.quadraticCurveTo(u * 0.05, -u * 0.88, -u * 0.17, -u * 0.74);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(u * 0.12, -u * 0.78, u * 0.026, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function rounded(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}
