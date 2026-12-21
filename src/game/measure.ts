import { TOKEN_HEIGHT, floorAt, type Platform, type Row, type World } from './engine';

/** Turns the words on screen into the level: the top of each letter becomes a platform. */
export function measureWorld(stage: HTMLElement, words: HTMLElement[], ids: string[]): World {
  const origin = stage.getBoundingClientRect();
  const style = getComputedStyle(words[0]!);
  const size = parseFloat(style.fontSize);
  const ctx = document.createElement('canvas').getContext('2d')!;
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;

  const lines = new Map<number, Platform[]>();
  let floorOf = new Map<number, number>();
  for (const word of words) {
    const node = word.firstChild!;
    for (let i = 0; i < node.textContent!.length; i += 1) {
      const range = document.createRange();
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const box = range.getBoundingClientRect();
      const glyph = ctx.measureText(node.textContent![i]!);
      const baseline = box.top - origin.top + glyph.fontBoundingBoxAscent;
      const line = Math.round(box.top);
      const platforms = lines.get(line) ?? [];
      platforms.push({ x0: box.left - origin.left, x1: box.right - origin.left, y: baseline - glyph.actualBoundingBoxAscent });
      lines.set(line, platforms);
      floorOf.set(line, baseline);
    }
  }

  const unit = Math.max(30, size * 0.42);
  const rows: Row[] = [...lines.keys()].sort((a, b) => a - b).map((key) => {
    const platforms = lines.get(key)!;
    // The run-in and the run-out, so the runner enters and leaves at letter height.
    platforms[0]!.x0 = -unit * 4;
    platforms.at(-1)!.x1 = origin.width + unit * 4;
    return { platforms, floor: floorOf.get(key)! };
  });

  const perRow = Math.ceil(ids.length / rows.length);
  const tokens = ids.map((id, i) => {
    const row = Math.floor(i / perRow);
    const x = ((i % perRow) + 0.72) * (origin.width / (perRow + 0.35));
    return { id, row, x, y: floorAt(rows[row]!, x) - unit * TOKEN_HEIGHT, taken: false };
  });
  return { width: origin.width, unit, rows, tokens };
}
