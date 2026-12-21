// Writes the rendered page into dist/index.html, so the content is there without JavaScript.
import { readFileSync, rmSync, writeFileSync } from 'node:fs';

const { render } = await import('../dist-ssr/entry-server.js');
const file = new URL('../dist/index.html', import.meta.url);
const html = readFileSync(file, 'utf8');
if (!html.includes('<!--app-->')) throw new Error('dist/index.html has no <!--app--> mark');
writeFileSync(file, html.replace('<!--app-->', () => render()));
rmSync(new URL('../dist-ssr', import.meta.url), { recursive: true });
