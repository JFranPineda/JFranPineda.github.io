import { describe, expect, it } from 'vitest';
import { poseAt, positionAt, settle } from './walk';

describe('positionAt', () => {
  it('goes from the first project to the last and stays inside', () => {
    expect([-50, 0, 500, 1000, 4000].map((y) => positionAt(y, 1000, 5))).toEqual([0, 0, 2, 4, 4]);
  });
  it('does not divide by zero before the gallery has a size', () => {
    expect(positionAt(10, 0, 5)).toBe(0);
  });
});

describe('settle', () => {
  it('rests in front of each project', () => {
    expect([1, 1.1, 1.2].map((p) => settle(p))).toEqual([1, 1, 1]);
    expect(settle(1.9)).toBe(2);
  });
  it('never walks backwards while the page moves forward', () => {
    const steps = Array.from({ length: 401 }, (_, i) => settle(i / 100));
    expect(steps.every((step, i) => i === 0 || step >= steps[i - 1]!)).toBe(true);
    expect(steps.at(-1)).toBe(4);
  });
});

it('shows the project in front flat and at full size', () => {
  expect(poseAt(0)).toEqual({ x: 0, turn: -0, scale: 1 });
  expect(poseAt(1).scale).toBeLessThan(1);
});
