import { useCallback, useEffect, useRef, useState } from 'react';
import { draw, type Burst } from './draw';
import { advance, createGame, jump, type Game } from './engine';
import { measureWorld } from './measure';

export interface Skill { id: string; name: string; short: string }

const AUTOPILOT_TOKENS = 2;

export function Level({ words, skills }: { words: string[]; skills: Skill[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<Game | null>(null);
  const playing = useRef(false);
  const [started, setStarted] = useState(false);
  const [collected, setCollected] = useState<ReadonlySet<string>>(new Set());
  const complete = collected.size === skills.length;

  const play = useCallback(() => {
    if (!playing.current) {
      playing.current = true;
      setStarted(true);
      if (game.current) game.current.autopilot = 0;
    }
    if (game.current) jump(game.current);
  }, []);

  const restart = () => {
    game.current?.world.tokens.forEach((token) => { token.taken = false; });
    setCollected(new Set());
  };

  useEffect(() => {
    const ctx = canvas.current!.getContext('2d')!;
    const labels = new Map(skills.map((skill) => [skill.id, skill.short]));
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let bursts: Burst[] = [];
    let frame = 0;
    let last = 0;
    let time = 0;
    let visible = true;

    const build = () => {
      const taken = new Set(game.current?.world.tokens.filter((t) => t.taken).map((t) => t.id));
      const letters = [...stage.current!.querySelectorAll<HTMLElement>('[data-word]')];
      const world = measureWorld(stage.current!, letters, skills.map((s) => s.id));
      for (const token of world.tokens) token.taken = taken.has(token.id);
      game.current = createGame(world, playing.current ? 0 : Math.max(0, AUTOPILOT_TOKENS - taken.size));
      const ratio = Math.min(devicePixelRatio, 2);
      canvas.current!.width = stage.current!.clientWidth * ratio;
      canvas.current!.height = stage.current!.clientHeight * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (still) game.current.runner.x = world.width * 0.3;
      if (still) game.current.runner.y = world.rows[0]!.platforms.find((p) => p.x1 > world.width * 0.3)!.y;
      draw(ctx, game.current, [], 0, labels);
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const elapsed = Math.min((now - last) / 1000, 0.1);
      last = now;
      // With reduced motion nothing moves until the visitor asks to play.
      if (!game.current || (still && !playing.current)) return;
      time += elapsed;
      const taken = advance(game.current, elapsed);
      if (taken.length) {
        bursts.push(...taken.map((t) => ({ x: t.x, y: t.y, row: t.row, label: t.id, age: 0 })));
        setCollected((before) => new Set([...before, ...taken.map((t) => t.id)]));
      }
      bursts = bursts.map((b) => ({ ...b, age: b.age + elapsed })).filter((b) => b.age < 0.8);
      draw(ctx, game.current, bursts, time, labels);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(loop); }
    };

    const size = new ResizeObserver(build);
    const view = new IntersectionObserver(([entry]) => { visible = entry!.isIntersecting; run(); });
    document.fonts.ready.then(() => { size.observe(stage.current!); view.observe(stage.current!); });

    // Space and arrow up only belong to the game once the visitor is playing and can see it.
    const onKey = (event: KeyboardEvent) => {
      const onControl = event.target instanceof Element && event.target.closest('a, button, input, pre');
      if (!playing.current || !visible || onControl || (event.key !== ' ' && event.key !== 'ArrowUp')) return;
      event.preventDefault();
      if (!event.repeat) play();
    };
    addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', run);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      view.disconnect();
      removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', run);
    };
  }, [play, skills]);

  return (
    <>
      <div className="stage" ref={stage} onPointerDown={(event) => { if (event.button === 0) play(); }}>
        <h1>
          {words.map((word, i) => (
            <span key={word}>{i > 0 && ' '}<span data-word>{word}</span></span>
          ))}
        </h1>
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <div className="hud">
        <ul aria-label="Con qué trabajo">
          {skills.map((skill) => (
            <li key={skill.id} className={collected.has(skill.id) ? 'on' : undefined}>{skill.name}</li>
          ))}
        </ul>
        <div className="play">
          <p aria-live="polite">
            {complete ? 'Juntaste todo. Abajo ves para qué lo uso.' : started ? 'Salta con clic, toque o espacio.' : 'Junta las monedas: es con lo que trabajo.'}
          </p>
          <button type="button" onClick={complete ? restart : play}>{complete ? 'Otra vez' : 'Saltar'}</button>
        </div>
      </div>
    </>
  );
}
