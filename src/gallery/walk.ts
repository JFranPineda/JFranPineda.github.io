/** Geometry of the project gallery, with no DOM. Positions are counted in frames: 0 is the first project. */
export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Where the visitor stands, from how far the page has scrolled through the gallery. */
export function positionAt(scrolled: number, distance: number, frames: number): number {
  return distance <= 0 ? 0 : clamp(scrolled / distance, 0, 1) * (frames - 1);
}

/**
 * Stops in front of each project for a while: the text can be read without the frame
 * sliding away, and the walk happens in between.
 */
export function settle(position: number, rest = 0.22): number {
  const frame = Math.floor(position);
  const between = clamp((position - frame - rest) / (1 - 2 * rest), 0, 1);
  return frame + between * between * (3 - 2 * between);
}

export interface Pose { x: number; turn: number; scale: number }

/** How a frame hangs at `offset` frames from the visitor; `x` is a share of the frame's width. */
export function poseAt(offset: number): Pose {
  const side = clamp(offset, -1.5, 1.5);
  return { x: offset * 1.04, turn: -side * 16, scale: 1 - Math.min(Math.abs(offset), 1) * 0.12 };
}
