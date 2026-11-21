# TaskFlowDB — Registro de cambios

**Versión:** 1.0 · **Fecha:** 20 de noviembre de 2026 · **Estado:** registro de los commits de esta copia

## Índice

- [Cómo se usa](#cómo-se-usa)
- [20 de noviembre de 2026](#20-de-noviembre-de-2026)
- [19 de noviembre de 2026](#19-de-noviembre-de-2026)

## Cómo se usa

Este archivo registra los cambios de la copia `TaskFlowDB app`. Las mejoras se
siguen en `MEJORAS.md` y los acuerdos en `DECISIONES.md`. Cada línea cita el
commit que contiene el cambio; se consultan con `git log --oneline`.

El original en `Pory y tareas\taskflow` no se modifica: comparte los primeros
seis commits con esta copia y desde ahí sigue su propio historial.

## 20 de noviembre de 2026

- Se ejecuta M-023: la barra lateral cambia de ancho arrastrando su borde
  derecho, con límites de 10 a 28 rem y guardado en `localStorage` bajo
  `tf-sidebar-width`. Sin migración. César la verificó en navegador con Ctrl+F5
  el 21 de noviembre: arrastre, límites, persistencia y botones de la barra.
- Se ejecuta M-022: acción `renameProject` en el store y edición del nombre del
  proyecto en `Sidebar` con doble clic, botón de lápiz, Enter para guardar y
  Escape para cancelar. Sin migración nueva. Falta probarlo en navegador.
- Se ejecuta M-020: migración `1795051000_dates.js` con tres fechas nuevas en
  proyectos y una en tareas, menú chevron `DateMenu` con registro, inicio,
  estimada y real en formato `dd/mm/aa`, integrado en la barra lateral y las
  cuatro vistas, fecha real automática al marcar hecha, prioridad de la real en
  Gantt y respaldo versión 3. Falta aplicar la migración y probarlo en navegador.
- Se ejecuta M-016: nueva colección `families`, campos `familyId` y `archived`
  en `projects`, familias en la barra lateral con chevron, ojo, color, lápiz,
  descarga y papelera, proyectos archivables y arrastrables, y respaldo JSON
  versión 2 con `families`. La migración se aplicó al reiniciar PocketBase y
  César verificó en navegador con Ctrl+F5 la creación, el color, el
  renombrado, el arrastre, el reordenado, el chevron y el archivado. Su
  observación sobre las vistas de un solo proyecto dio origen a M-021.
- `ca43dd2` — se registra la verificación en navegador de M-015: persistencia al
  recargar, aviso sin PocketBase, recuperación de datos y respaldo JSON.
- Se ejecutan M-017 a M-019: el `id` aparece como generado por PocketBase en
  `ESPECIFICACION_FUNCIONAL.md`, el comentario de `utils.ts` cita `MAX_DEPTH` y
  `SITE-MAP.md` documenta el aviso de conexión. Se actualizan `MEJORAS.md`,
  `ROADMAP.md` y este archivo.
- `a1c9fff` — se registran M-017 a M-020 en `MEJORAS.md`.
- `aae5358` — se crea este archivo y se agrega M-016 (familias de proyectos en la
  barra lateral) a `MEJORAS.md`.

## 19 de noviembre de 2026

- `ff13b31` — la documentación pasa a describir PocketBase como backend real y
  cierra M-015.
- `23a88c6` — el store usa PocketBase; se eliminan Dexie y `src/lib/db.ts`, y se
  agrega `src/lib/pocketbase.ts`.
- `c51b8aa` — esquema inicial de PocketBase en `pb_migrations/`.
- `a374426` y `b1d9181` — renombrado de TaskFlow a TaskFlowDB en código,
  documentación y base IndexedDB.
- `ae4b5d0` — documentación actualizada para el nuevo backend.
- `e131a4c` y `427b1d0` — acuerdo A-12 y mejora M-015 registrados.
- `14cc196`, `66d2565` y `d346a55` — pendientes PD-01 a PD-06 vinculados a M-009
  a M-014 y mejoras M-001 a M-008 cerradas.
- `9a572cf` — límite de 10 niveles y validación al mover tareas.
- `5b222a0` y `379ac20` — correcciones documentales y primer commit con la
  documentación inicial.
