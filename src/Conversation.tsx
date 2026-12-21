import { useEffect, useRef, useState } from 'react';

interface Turn { ask: string; steps: string[]; answer: string }

const TURNS: Turn[] = [
  {
    ask: '¿Este tóner sirve para mi impresora?',
    steps: ['Redis: turno tomado, sesión cargada', 'Herramienta: validar_compatibilidad', 'Odoo: compatible, 14 en stock'],
    answer: 'Sí, es compatible y tenemos 14 unidades. ¿Lo agrego a tu carrito?',
  },
  {
    ask: 'Quiero dos. ¿Cuánto sería?',
    steps: ['Redis: turno tomado, sesión cargada', 'Herramienta: agregar_carrito', 'Odoo: precio vigente, IGV calculado'],
    answer: 'Listo, agregué 2 unidades. El total es S/ 378 con IGV. ¿Te preparo la cotización?',
  },
  {
    ask: 'Prefiero hablar con una persona',
    steps: ['Redis: turno tomado, sesión cargada', 'Decisión: derivar', 'Chatwoot: asesor asignado con una nota del caso'],
    answer: 'Claro. Te atiende un asesor y ya tiene el resumen de lo que conversamos.',
  },
];

/** A scripted replay of how the sales agent handles a message. It calls no service. */
export function Conversation() {
  const [current, setCurrent] = useState(0);
  // Starts finished, so the example can be read without touching anything.
  const [shown, setShown] = useState(99);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const turn = TURNS[current]!;

  useEffect(() => () => clearInterval(timer.current), []);

  const ask = (index: number) => {
    clearInterval(timer.current);
    setCurrent(index);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setShown(99);
    setShown(0);
    timer.current = setInterval(() => setShown((n) => { if (n >= 3) clearInterval(timer.current); return n + 1; }), 650);
  };

  return (
    <div className="chat">
      <div className="screen" aria-live="polite">
        <p className="in">{turn.ask}</p>
        <ol>
          {turn.steps.map((step, i) => <li key={step} className={i < shown ? 'on' : undefined}>{step}</li>)}
        </ol>
        <p className={shown > turn.steps.length - 1 ? 'out on' : 'out'}>{turn.answer}</p>
      </div>
      <div className="asks">
        {TURNS.map((t, i) => (
          <button type="button" key={t.ask} aria-pressed={i === current} onClick={() => ask(i)}>{t.ask}</button>
        ))}
      </div>
      <p className="note">Simulación con datos de ejemplo.</p>
    </div>
  );
}
