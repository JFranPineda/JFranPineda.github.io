# Portafolio de Jesus Pineda

https://jfranpineda.github.io

React, TypeScript y Vite. El HTML se genera al compilar, así que los proyectos se leen aunque no cargue el JavaScript.

- `src/game/`: el juego de la portada. `engine.ts` tiene las reglas, sin DOM ni canvas; `measure.ts` convierte las
  letras del nombre en plataformas.
- `src/gallery/`: la galería de proyectos. `walk.ts` calcula el recorrido. En pantallas chicas o con movimiento
  reducido se muestra la lista, con el mismo contenido.

```bash
npm install
npm run dev     # desarrollo
npm test        # pruebas
npm run build   # deja el sitio en dist/
```

Cada push a `main` prueba, compila y publica con GitHub Actions.

**No agregar un `CNAME`, un service worker, almacenamiento del navegador ni una carpeta con el nombre de otro
repositorio.** Los demás proyectos de la cuenta se publican bajo este mismo dominio. Una prueba lo comprueba.

La licencia cubre el código. Las capturas de `public/img/` pertenecen a sus titulares.
