import { useState } from 'react';
import { Conversation } from './Conversation';
import { Gallery } from './gallery/Gallery';
import { Level, type Skill } from './game/Level';
import { SAMPLES } from './samples';

const SKILLS: Skill[] = [
  { id: 'ts', name: 'TypeScript', short: 'TS' },
  { id: 'react', name: 'React', short: 'Re' },
  { id: 'sql', name: 'SQL', short: 'SQL' },
  { id: 'redis', name: 'Redis', short: 'Rd' },
  { id: 'python', name: 'Python', short: 'Py' },
  { id: 'skills', name: 'Skills de agentes', short: 'Sk' },
  { id: 'mcp', name: 'MCP', short: 'MCP' },
  { id: 'claude', name: 'API de Claude', short: 'API' },
];

export function App() {
  return (
    <>
      <a className="skip" href="#proyectos">Ir a los proyectos</a>
      <header className="hero">
        <div className="top">
          <p className="lead">Desarrollador full stack. Construyo plataformas de educación en línea y agentes de IA.</p>
          <nav aria-label="Secciones">
            <a href="#proyectos">Proyectos</a>
            <a href="#trabajo">Cómo trabajo</a>
            <a href="#codigo">Código</a>
            <a href="#contacto">Contacto</a>
          </nav>
        </div>
        <Level words={['Jesus', 'Pineda']} skills={SKILLS} />
      </header>
      <main>
        <Projects />
        <Work />
        <Code />
        <Others />
      </main>
      <footer id="contacto" className="contact">
        <h2>¿Conversamos?</h2>
        <p>Vivo en Lima, trabajo en remoto y llevo 6 años desarrollando software.</p>
        <p><a className="mail" href="mailto:jpinedas@uni.pe">jpinedas@uni.pe</a></p>
        <p className="links">
          <a href="https://www.linkedin.com/in/jfranpineda">LinkedIn</a>
          <a href="https://github.com/JFranPineda">GitHub</a>
        </p>
      </footer>
    </>
  );
}

function Projects() {
  return (
    <Gallery names={['Math Jump', 'Richi Academy', 'Agente de ventas', 'Asistente del ERP', 'Virtual Sign']}>
      <article className="panel sky">
        <div>
          <h3>Math Jump</h3>
          <p className="big">Un juego de matemáticas dentro del aula virtual.</p>
          <p>El profesor escribe en el banco de preguntas de Moodle, como siempre, y el juego se actualiza. El servidor decide la respuesta correcta, el tiempo y la nota, para que no se puedan alterar desde el navegador.</p>
          <p className="stack">React, TypeScript, PHP, Moodle, MySQL. Más de 450 pruebas PHPUnit. En beta.</p>
        </div>
        <img draggable={false} src="/img/math-jump.webp" width="1440" height="763" alt="Nivel de Math Jump: un personaje corre entre monedas con el símbolo pi y un bloque de pregunta." />
      </article>

      <article className="panel blue">
        <div>
          <h3>Richi Academy</h3>
          <p className="big">El aula y el sitio de una academia en línea.</p>
          <p>Migré el aula de Moodle 4.3 a 5.3, en producción desde octubre de 2026. El tema y los plugins son propios y el núcleo de Moodle quedó sin modificar. El sitio comercial se genera desde el mismo Moodle.</p>
          <p className="stack">PHP, Moodle, MySQL, Docker, Nginx.</p>
          <p><a className="go" href="https://richiacademy.com">Visitar richiacademy.com</a></p>
        </div>
        <img draggable={false} src="/img/richi.webp" width="1280" height="800" loading="lazy" alt="Portada del sitio de Richi Academy." />
      </article>

      <article className="panel green">
        <div>
          <h3>Agente de ventas</h3>
          <p className="big">Atiende por WhatsApp con 9 herramientas.</p>
          <p>Tiene prohibido inventar precios o stock: los consulta en el ERP. Redis evita que responda dos veces y guarda la conversación. Si hace falta, pasa el caso a una persona.</p>
          <p className="stack">OpenAI, n8n, Redis, Chatwoot, Odoo, Mercado Pago.</p>
        </div>
        <Conversation />
      </article>

      <article className="panel lilac">
        <div>
          <h3>Asistente del ERP</h3>
          <p className="big">Responde sobre el proyecto abierto y dice dónde está cada dato.</p>
          <p className="stack">API de Claude, Python, Odoo, PostgreSQL.</p>
        </div>
        <dl>
          <div><dt>Respeta los permisos</dt><dd>Lo que una persona no puede ver en el ERP tampoco llega a la IA.</dd></div>
          <div><dt>Mide lo que cuesta</dt><dd>Guarda los tokens y el costo aproximado de cada pregunta.</dd></div>
          <div><dt>Cambia de proveedor</dt><dd>Funciona con Claude o Kimi. Agregar otro es un archivo nuevo y una línea de registro.</dd></div>
        </dl>
      </article>

      <article className="panel night">
        <div>
          <h3>SIMI Virtual Sign</h3>
          <p className="big">Comprueba que nadie cambió un PDF firmado.</p>
          <p>Verifica firmas hechas con DNI electrónico. Si el archivo no es, byte por byte, la versión final más una firma, lo rechaza y explica por qué.</p>
          <p className="stack">Python, Django, pyHanko, Docker, GitHub Actions. Más de 270 pruebas.</p>
          <p><a className="go" href="https://firma.talktosimi.com">Visitar firma.talktosimi.com</a></p>
        </div>
        <img draggable={false} src="/img/firma.webp" width="1280" height="800" loading="lazy" alt="Portada de SIMI Virtual Sign." />
      </article>
    </Gallery>
  );
}

function Work() {
  return (
    <section id="trabajo" className="work">
      <h2>El agente escribe código. Yo planifico, reviso y decido.</h2>
      <p className="tools">Uso Claude Code, Codex y Gemini, con Skills propias, servidores MCP y línea de comandos.</p>
      <div className="case">
        <div>
          <h3>Un caso real: cursos que no terminaban de borrarse</h3>
          <dl>
            <div><dt>Problema</dt><dd>Dos cursos del aula quedaron marcados como «se borrará en unos momentos» para siempre.</dd></div>
            <div><dt>Causa</dt><dd>Tenían sesiones de un módulo de videoclases ya desactivado. Moodle fallaba a mitad del borrado.</dd></div>
            <div><dt>Decisión</dt><dd>Resolverlo en un plugin propio, sin tocar el núcleo, y agregar una página para rescatar los cursos atascados.</dd></div>
            <div><dt>Comprobación</dt><dd>Cuatro pruebas automáticas y una revisión en el navegador.</dd></div>
          </dl>
          <div className="bars" role="img" aria-label="En la prueba, borrar un curso bajó de 31 segundos a 1 segundo.">
            <p><b>31 s</b><span>Antes</span></p>
            <p><b>1 s</b><span>Después</span></p>
          </div>
        </div>
        <figure>
          <figcaption>Reglas reales que el agente lee antes de tocar el aula</figcaption>
          <ul>
            <li>NUNCA editar core de Moodle. Si una tarea parece exigir core: parar y escalar al usuario.</li>
            <li>Verificación SIEMPRE en navegador con captura: 1440&nbsp;px y 390&nbsp;px, como admin y como alumno. Sin captura no hay «hecho».</li>
            <li>Nunca contraseñas ni datos de alumnos en el repo.</li>
          </ul>
        </figure>
      </div>
    </section>
  );
}

function Code() {
  const [open, setOpen] = useState(0);
  const sample = SAMPLES[open]!;
  return (
    <section id="codigo" className="code">
      <h2>Código que puedes leer</h2>
      <div className="tabs">
        {SAMPLES.map((s, i) => <button type="button" key={s.file} aria-pressed={i === open} onClick={() => setOpen(i)}>{s.title}</button>)}
      </div>
      <div className="sample">
        <div>
          <p>{sample.about}</p>
          <p className="stack">{sample.stack}</p>
          <p><a className="go" href={sample.url}>Ver {sample.file} en GitHub</a></p>
        </div>
        <pre tabIndex={0} aria-label={`Fragmento de ${sample.file}`}><code>{sample.code}</code></pre>
      </div>
    </section>
  );
}

function Others() {
  return (
    <section className="others">
      <h2>También hice</h2>
      <ul>
        <li><h3>Buscador de 10 119 empresas</h3><p>Guarda intacta cada descarga, arma aparte la ficha vigente y encuentra resultados aunque falten tildes o haya errores.</p><p className="stack">SQL, PostgreSQL, FastAPI, React</p></li>
        <li><h3>Complemento de AutoCAD</h3><p>Genera planos eléctricos, calcula rutas y sincroniza los datos con el ERP. Lo desarrollamos entre 4 personas.</p><p className="stack">C#, .NET 8, Python. Más de 3000 pruebas</p></li>
        <li><h3>App móvil de nutrición</h3><p>Planes de alimentación, recetas y evolución del paciente en iOS y Android.</p><p className="stack">React Native, Laravel, Odoo</p></li>
      </ul>
      <p>El código de estos proyectos es privado, pero puedo mostrarlos funcionando en una llamada.</p>
    </section>
  );
}
