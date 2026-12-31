# Reparto de trabajo entre asistentes

Tablero para que Claude y ChatGPT trabajen a la vez sin pisarse. Cada uno toca **solo** sus carpetas.
Antes de empezar, leer también `AGENTS.md`.

## Claude

Carpetas y archivos: `assets/`, `index.html`, `reporte.html`, `scripts/`, `mcp/`, `manuales/gkf2600/`, `obsidian-mtto/`, `export-fracttal/`.

- [x] Ficha de equipos y Seguimiento caben en el celular.
- [x] Teléfonos ocultos en los reportes de turno (solo quedan los 4 últimos dígitos).
- [x] Los datos grandes no se bajan otra vez si no cambiaron.
- [ ] Cargar el reporte del día cuando llegue.
- [ ] Guía 3D de la BOSCH GKF 2600: pendientes en `manuales/gkf2600/recorrido/PENDIENTES.md`.
- [ ] Revisar y publicar lo que entregue ChatGPT.

## ChatGPT

Rama: `chatgpt/presentacion`. Carpetas: `presentacion/` y `docs/ingles/`. Nada fuera de ahí.

- [ ] **1. Página de presentación** (`presentacion/index.html`): una sola página para mostrar el proyecto a la gerencia en 3 minutos.
- [ ] **2. Imagen de portada** (`presentacion/portada.webp`, menos de 300 KB).
- [ ] **3. Glosario de inglés de mantenimiento** (`docs/ingles/glosario.md`): 60 palabras con ejemplo.
- [ ] **4. Revisión de textos de la guía 3D** (`docs/ingles/revision-guia.md`): solo una lista de frases confusas y su propuesta. No editar la guía.

## Reglas para los dos

1. No subir a `master` el trabajo de ChatGPT directamente: va en su rama y Claude lo revisa.
2. No correr `npm run sync` desde la rama de ChatGPT: cambia archivos de Claude.
3. El repositorio es público: sin teléfonos, nombres de trabajadores, fotos de planta, precios ni claves.
4. No inventar datos, ahorros ni porcentajes. Lo que no se sepa se marca "por confirmar".
5. No borrar historial ni reescribir ramas con `--force`.
6. Al terminar una tarea, decir en el mensaje del commit cuál es (1 a 4). Claude marca la casilla aquí.

## Datos que se pueden usar en la presentación

- 349 fichas de equipo en la aplicación.
- 493 reportes de turno organizados, desde el 1 de agosto de 2026.
- 30 intervenciones detalladas en la bitácora.
- Guía 3D de la encapsuladora BOSCH GKF 2600, con 149 pasos: https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/guia/
- Aplicación: https://theo272004.github.io/equipos-repuestos/
