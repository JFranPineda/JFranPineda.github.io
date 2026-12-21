import { Children, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { drawRunner } from '../game/draw';
import { clamp, poseAt, positionAt, settle } from './walk';

/** Walking needs room and motion; everybody else gets the list, which holds the same content. */
const CAN_WALK = '(min-width: 1100px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)';
/** Scroll needed to go from one project to the next, in screens. */
const PACE = 0.9;
const RUNNER = 62;

export function Gallery({ names, children }: { names: string[]; children: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const runner = useRef<HTMLCanvasElement>(null);
  const cursor = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ x: number; scroll: number; moved: boolean } | null>(null);
  const [canWalk, setCanWalk] = useState(false);
  const [chosen, setChosen] = useState<'gallery' | 'list'>('gallery');
  const [current, setCurrent] = useState(0);
  const [label, setLabel] = useState('');
  const walking = canWalk && chosen === 'gallery';
  const last = names.length - 1;

  useEffect(() => {
    const media = matchMedia(CAN_WALK);
    const update = () => setCanWalk(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const distance = () => section.current!.offsetHeight - innerHeight;
  const goTo = (frame: number) => {
    const top = section.current!.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + (clamp(frame, 0, last) / last) * distance(), behavior: 'smooth' });
  };

  useEffect(() => {
    if (!walking) return;
    const frames = [...track.current!.children] as HTMLElement[];
    const canvas = runner.current!;
    const ctx = canvas.getContext('2d')!;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = canvas.height = RUNNER * 1.5 * ratio;
    let shown = -1;
    let request = 0;
    let facing = 1;

    const paint = () => {
      request = 0;
      const target = settle(positionAt(-section.current!.getBoundingClientRect().top, distance(), names.length));
      const before = shown < 0 ? target : shown;
      // Eases towards the scroll, so a mouse wheel does not make the frames jerk.
      shown = Math.abs(target - before) < 0.0008 ? target : before + (target - before) * 0.16;
      const speed = shown - before;
      if (Math.abs(speed) > 0.0004) facing = Math.sign(speed);

      frames.forEach((frame, i) => {
        const pose = poseAt(i - shown);
        const sway = clamp(speed * 42, -2.2, 2.2);
        frame.style.transform = `translateX(${pose.x * 100}%) rotateY(${pose.turn}deg) rotate(${sway}deg) scale(${pose.scale})`;
        frame.style.visibility = Math.abs(i - shown) > 1.6 ? 'hidden' : 'visible';
      });
      canvas.style.left = `${(shown / last) * 100}%`;
      ctx.setTransform(ratio * facing, 0, 0, ratio, (canvas.width / 2), 0);
      ctx.clearRect(-RUNNER, 0, RUNNER * 2, RUNNER * 2);
      drawRunner(ctx, 0, RUNNER * 1.46, RUNNER, target === shown ? 0 : shown * 4.2, 0);
      setCurrent(Math.round(shown));
      if (target !== shown) request = requestAnimationFrame(paint);
    };
    const schedule = () => { request ||= requestAnimationFrame(paint); };

    schedule();
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(request);
      removeEventListener('scroll', schedule);
      removeEventListener('resize', schedule);
      frames.forEach((frame) => frame.removeAttribute('style'));
    };
  }, [walking, last, names.length]);

  // Arrow keys walk while the gallery fills the screen.
  useEffect(() => {
    if (!walking) return;
    const onKey = (event: KeyboardEvent) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      const box = section.current!.getBoundingClientRect();
      if (!step || event.altKey || event.ctrlKey || event.metaKey || box.top > 1 || box.bottom < innerHeight - 1) return;
      event.preventDefault();
      goTo(current + step);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  const frameUnder = (event: PointerEvent) => {
    const frame = (event.target as Element).closest('article');
    return frame ? [...track.current!.children].indexOf(frame) : -1;
  };
  const onMove = (event: PointerEvent) => {
    if (!walking || event.pointerType !== 'mouse') return;
    cursor.current!.style.transform = `translate(${event.clientX}px,${event.clientY}px)`;
    const frame = frameUnder(event);
    const interactive = (event.target as Element).closest('a, button, .screen');
    setLabel(interactive ? '' : frame >= 0 && frame !== current ? `Ir a ${names[frame]}` : 'Arrastra');
    if (!drag.current) return;
    const moved = event.clientX - drag.current.x;
    if (Math.abs(moved) > 4) drag.current.moved = true;
    if (drag.current.moved) scrollTo({ top: drag.current.scroll - moved * 1.1, behavior: 'instant' });
  };
  const onDown = (event: PointerEvent) => {
    if (!walking || event.button !== 0 || (event.target as Element).closest('a, button, .screen')) return;
    drag.current = { x: event.clientX, scroll: scrollY, moved: false };
    if (event.pointerType === 'mouse') event.preventDefault();
  };
  const onUp = (event: PointerEvent) => {
    const { current: held } = drag;
    drag.current = null;
    if (!held) return;
    const frame = frameUnder(event);
    if (held.moved) goTo(current);
    else if (frame >= 0 && frame !== current) goTo(frame);
  };

  return (
    <section
      id="proyectos"
      ref={section}
      className={walking ? 'projects walking' : 'projects'}
      style={walking ? { height: `${(1 + last * PACE) * 100}vh` } : undefined}
      onPointerMove={onMove}
      onPointerDown={onDown}
      onPointerUp={onUp}
      onPointerLeave={() => { drag.current = null; setLabel(''); }}
    >
      <div className="room">
        <div className="room-top">
          <h2>Proyectos</h2>
          {canWalk && (
            <div className="switch" role="group" aria-label="Cómo ver los proyectos">
              <button type="button" aria-pressed={walking} onClick={() => setChosen('gallery')}>Galería</button>
              <button type="button" aria-pressed={!walking} onClick={() => setChosen('list')}>Lista</button>
            </div>
          )}
        </div>
        <div
          className="track"
          ref={track}
          // Tabbing to a link of a project further on walks up to it.
          onFocus={(event) => {
            const frame = Children.count(children) && [...track.current!.children].findIndex((f) => f.contains(event.target));
            if (walking && frame !== current && event.target.matches(':focus-visible')) goTo(frame);
          }}
        >
          {children}
        </div>
        {walking && (
          <div className="path">
            <button type="button" aria-label="Proyecto anterior" disabled={current === 0} onClick={() => goTo(current - 1)}>←</button>
            <ol>
              <canvas ref={runner} aria-hidden="true" />
              {names.map((name, i) => (
                <li key={name} style={{ left: `${(i / last) * 100}%` }}>
                  <button type="button" aria-current={i === current ? 'true' : undefined} onClick={() => goTo(i)}>{name}</button>
                </li>
              ))}
            </ol>
            <button type="button" aria-label="Proyecto siguiente" disabled={current === last} onClick={() => goTo(current + 1)}>→</button>
          </div>
        )}
      </div>
      {walking && <span ref={cursor} className={label ? 'cursor on' : 'cursor'} aria-hidden="true"><i>{label}</i></span>}
    </section>
  );
}
