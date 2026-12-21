import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { render } from './entry-server';
import { SAMPLES } from './samples';

const root = new URL('..', import.meta.url).pathname;
const sources = readdirSync(`${root}src`, { recursive: true, encoding: 'utf8' })
  .filter((file) => /\.(ts|tsx)$/.test(file) && !file.includes('.test.'))
  .map((file) => readFileSync(`${root}src/${file}`, 'utf8'));

it('cannot reach the other sites published under this domain', () => {
  // GitHub Pages serves every repository of the account from the same origin.
  for (const name of ['CNAME', 'public/CNAME', 'public/sw.js', 'public/calendario-adviento']) {
    expect(existsSync(root + name), name).toBe(false);
  }
  for (const source of sources) expect(source).not.toMatch(/serviceWorker|localStorage|sessionStorage|indexedDB|document\.cookie/);
});

it('has every project in the HTML, before any script runs', () => {
  const html = render();
  for (const text of ['Math Jump', 'Richi Academy', 'Agente de ventas', 'Asistente del ERP', 'SIMI Virtual Sign', 'mailto:']) {
    expect(html).toContain(text);
  }
});

it('shows code that is really in the engine', () => {
  const squash = (code: string) => code.replace(/\s+/g, ' ');
  const engine = squash(readFileSync(`${root}src/game/engine.ts`, 'utf8'));
  const sample = SAMPLES.find((s) => s.file === 'engine.ts')!;
  expect(engine).toContain(squash(sample.code));
});
