export interface Sample { title: string; file: string; about: string; stack: string; url: string; code: string }

const REPO = 'https://github.com/JFranPineda';

export const SAMPLES: Sample[] = [
  {
    title: 'El juego de esta portada',
    file: 'engine.ts',
    about: 'Las reglas del juego no conocen la pantalla, así que se prueban solas. Esta parte resuelve un salto mal calculado: el personaje trepa la letra en vez de quedarse trabado.',
    stack: 'React 19, TypeScript, Vite, Vitest.',
    url: `${REPO}/JFranPineda.github.io/blob/main/src/game/engine.ts`,
    code: `const ahead = runner.x + SPEED * unit * dt;
const wall = floorAt(row, ahead);
if (runner.y > wall + 1) {
  const rise = runner.y - wall + unit * 0.2;
  const climbSpeed = Math.sqrt(2 * GRAVITY * unit * rise);
  // A badly timed jump hits the side of a letter:
  // climb it instead of getting stuck.
  if (runner.vy >= 0) launch(runner, climbSpeed);
} else {
  runner.x = ahead;
}`,
  },
  {
    title: 'Módulos que se instalan',
    file: 'moduleRegistry.ts',
    about: 'Frontend de un sistema de mantenimiento predictivo. El servidor dice qué módulos tiene cada cliente y el navegador descarga solo esos. Si uno todavía no tiene pantalla, la aplicación arranca igual.',
    stack: 'React 19, TypeScript, Redux Toolkit, Tailwind CSS 4. 171 pruebas.',
    url: `${REPO}/predictive-front/blob/main/src/app/moduleRegistry.ts`,
    code: `export async function loadModules(
  installedCodes: string[],
): Promise<ModuleDefinition[]> {
  const loaders = installedCodes.flatMap(
    (code) => LOADERS[code] ?? [],
  );
  const definitions = await Promise.all(
    loaders.map((load) => load()),
  );
  return definitions.map((entry) => entry.default);
}`,
  },
];
