# MEJORAS · TaskFlowDB

**Versión:** 1.7 · **Fecha:** 20 de noviembre de 2026 · **Estado:** M-001 a M-008, M-015 a M-020, M-022 y M-023 hechas; M-009 a M-014 y M-021 pendientes

Aquí se archivan las mejoras que salen durante el trabajo y que **no** forman parte del PRD. El listado de mejoras es la tabla de abajo.

## Índice

- [Cómo se usa](#cómo-se-usa)
- [Listado de mejoras](#listado-de-mejoras)
- [Notas](#notas)

## Cómo se usa

- Cada mejora lleva el siguiente ID: `M-001`, `M-002`, …
- **Concepto:** una línea corta, en español.
- **Estado:** `Pendiente`, `En curso`, `Hecha` o `Descartada`.
- Ninguna fila se borra: solo cambia de estado.
- No se implementa nada de esta lista hasta que César lo pida.
- Formato tomado de `MEJORAS.md` de Máquina Útil (MU), en
  `C:\Users\lench\Desktop\Maquina_Util\MU Web\Docs\MEJORAS.md`.

## Listado de mejoras

| ID | Concepto | Estado |
|---|---|---|
| M-001 | Documentación inicial de TaskFlowDB | Hecha |
| M-002 | Corregir las fuentes de datos documentadas de la vista Árbol | Hecha |
| M-003 | Corregir el diagrama de estructura del mapa de vistas | Hecha |
| M-004 | Aplicar el límite de 10 niveles también al mover tareas | Hecha |
| M-005 | Documentar las fechas por defecto en Gantt | Hecha |
| M-006 | Documentar el aviso al importar un respaldo inválido | Hecha |
| M-007 | Precisar el uso real del índice compuesto | Hecha |
| M-008 | Corregir el conteo de documentos en la verificación | Hecha |
| M-009 | Evitar la pérdida de datos al borrar los datos del sitio | Pendiente |
| M-010 | Decidir si se necesitan cuentas de usuario | Pendiente |
| M-011 | Decidir dónde y cómo publicar la app | Pendiente |
| M-012 | Definir metas numéricas de éxito | Pendiente |
| M-013 | Control de versiones y validación al importar JSON | Pendiente |
| M-014 | Decidir si las vistas tienen URL propia o historial | Pendiente |
| M-015 | Integrar PocketBase como backend de TaskFlowDB | Hecha |
| M-016 | Familias de proyectos en la barra lateral | Hecha |
| M-017 | Corregir quién genera el id de las tareas | Hecha |
| M-018 | Corregir el límite citado en un comentario de `utils.ts` | Hecha |
| M-019 | Documentar el aviso de conexión de PocketBase | Hecha |
| M-020 | Poner y cambiar fechas desde la app | Hecha |
| M-021 | Ver todos los proyectos a la vez y ocultarlos por familia | Pendiente |
| M-022 | Renombrar proyectos con doble clic y botón de lápiz | Hecha |
| M-023 | Redimensionar el ancho de la barra lateral arrastrando su borde | Hecha |

## Notas

Las mejoras M-002 a M-008 se resolvieron el 19 de noviembre de 2026. Cada nota
conserva el motivo y la verificación originales. M-009 a M-014 vienen de PD-01
a PD-06 de `DECISIONES.md`, en el mismo orden. M-015 viene del acuerdo A-12 y
se ejecutó el 19 de noviembre de 2026. M-016 a M-020 fueron pedidas por César
el 20 de noviembre de 2026; M-016 a M-019 se ejecutaron ese mismo día. M-021
fue pedida por César el 20 de noviembre de 2026 al probar M-016, y M-022 al
probar M-020. M-023 fue pedida por César el 20 de noviembre de 2026.

- **M-001:** tipo documentación. Motivo: el proyecto no tenía documentación;
  el comportamiento solo estaba en el código y en el `README.md`. Resultado
  esperado: un conjunto de documentos en `Docs/` que explique el porqué, las
  reglas, la arquitectura, los datos, las decisiones y las etapas. Referencia de
  formato: documentación de Máquina Útil (MU), en
  `C:\Users\lench\Desktop\Maquina_Util`. Trabajo realizado: creados
  `Docs/README.md`, `Docs/PRD.md`, `Docs/ESPECIFICACION_FUNCIONAL.md`,
  `Docs/SITE-MAP.md`, `Docs/ARQUITECTURA.md`, `Docs/MODELO_DE_DATOS.md`,
  `Docs/DECISIONES.md` y `Docs/ROADMAP.md`. Verificación: comprobar que los ocho
  documentos creados existen en `Docs/` (nueve archivos en total); comprobar que cada documento empieza con un
  índice y que los enlaces del índice coinciden con sus secciones; comprobar que
  los nombres y datos técnicos coinciden con el código (`package.json`,
  `src/lib/types.ts`, `src/lib/db.ts`, `src/store/task-store.ts`). La revisión
  posterior de esta documentación dio origen a M-002 hasta M-008.

- **M-002:** tipo documentación. Motivo: `SITE-MAP.md` (tabla V-01) afirma que
  el Árbol usa `getChildren` e `isVisible`, pero `tree-view.tsx` importa
  `getChildren` y `subtreeStats`; `isVisible` no se usa en ningún componente.
  Resultado esperado: la tabla V-01 nombre solo las funciones que el Árbol usa
  realmente. Archivos a tocar: `Docs/SITE-MAP.md`. Verificación: comparar la
  fila V-01 con los `import` de `src/components/views/tree-view.tsx`; confirmar
  que `isVisible` no aparece como fuente de datos en ningún documento.

- **M-003:** tipo documentación. Motivo: el diagrama de `SITE-MAP.md` muestra
  `main` dentro de `TopBar`; en `app.tsx` ambos son hermanos dentro de un `div`.
  Resultado esperado: el diagrama refleje la jerarquía real: `App` → `Sidebar`
  y `div` → `TopBar` + `main` → las cuatro vistas. Archivos a tocar:
  `Docs/SITE-MAP.md`. Verificación: comparar el diagrama con
  `src/components/app.tsx`, líneas 45 a 68.

- **M-004:** tipo código y documentación. Motivo: con el límite anterior,
  `addTask` respetaba `MAX_DEPTH = 5`, pero `moveTask` solo validaba en la zona
  `inside`; al mover como hermano (`before`/`after`) una rama podía quedar por
  encima del límite. Esto contradecía `ESPECIFICACION_FUNCIONAL.md` (sección 3) y
  el acuerdo A-01 de `DECISIONES.md`. Decisión tomada: se eligió la opción A y
  además César fijó el límite en **10 niveles**, así que `MAX_DEPTH = 9` y
  `depth` va de 0 a 9. Resolución: `addTask` sigue validando el límite;
  `moveTask` valida `nivel del destino + altura del subárbol` en `before`/`after`
  y `nivel del destino + 1 + altura del subárbol` en `inside`; `types.ts` y el
  Kanban usan el nuevo valor. Archivos tocados: `src/store/task-store.ts`,
  `src/lib/types.ts`, `src/components/views/kanban-view.tsx`, `README.md`,
  `Docs/README.md`, `Docs/PRD.md`, `Docs/ESPECIFICACION_FUNCIONAL.md`,
  `Docs/ARQUITECTURA.md`, `Docs/MODELO_DE_DATOS.md` y `Docs/DECISIONES.md`.
  Verificación: `npm run build` pasó, incluida la revisión de tipos; queda la
  prueba en navegador de mover una rama de 10 niveles en las tres zonas y
  confirmar que `depth` de todo el subárbol sigue entre 0 y 9.

- **M-005:** tipo documentación. Motivo: `ESPECIFICACION_FUNCIONAL.md`
  (sección 5) dice que las barras usan las fechas de inicio y vencimiento, pero
  `gantt-view.tsx` usa `createdAt` cuando ambas faltan. Resultado esperado: la
  sección 5 indique el orden `startDate`, si no `dueDate`, si no `createdAt`, y
  lo mismo para el fin de la barra. Archivos a tocar:
  `Docs/ESPECIFICACION_FUNCIONAL.md`. Verificación: crear una tarea sin fechas y
  comprobar que aparece en Gantt con la fecha de creación.

- **M-006:** tipo documentación. Motivo: `ESPECIFICACION_FUNCIONAL.md`
  (sección 6) registra el error «Formato inválido», pero no el aviso que
  `sidebar.tsx` muestra al usuario: «El archivo no es un respaldo válido de
  TaskFlowDB.». Resultado esperado: la sección 6 describa tanto el error interno
  como el mensaje visible. Archivos a tocar:
  `Docs/ESPECIFICACION_FUNCIONAL.md`. Verificación: importar un JSON sin
  `projects` o sin `tasks` y comprobar que aparece el aviso y que no se borran
  los datos.

- **M-007:** tipo documentación. Motivo: `MODELO_DE_DATOS.md` (sección 4) afirma
  que el índice `[projectId+parentId]` sirve para obtener los hijos;
  `getChildren` filtra el arreglo en memoria y el índice no se consulta.
  Resultado esperado: el documento diga que el índice está declarado en Dexie
  pero hoy no se usa, o bien que se use en código. Archivos a tocar:
  `Docs/MODELO_DE_DATOS.md`. Verificación: buscar consultas
  `.where('[projectId+parentId]')` en `src/`: hoy no hay ninguna.

- **M-008:** tipo documentación. Motivo: la verificación de M-001 dice «los ocho
  documentos», pero en `Docs/` hay nueve contando `MEJORAS.md`. Resultado
  esperado: el texto distinga los ocho documentos creados del total de nueve
  archivos. Archivos a tocar: `Docs/MEJORAS.md`. Verificación: contar los
  archivos `.md` de `Docs/` y comparar con el texto de la verificación.

- **M-009:** origen PD-01. Motivo: todos los datos viven en IndexedDB; al borrar
  los datos del sitio en el navegador se pierden si no se exportó antes.
  Resultado esperado: acordar y aplicar una medida contra la pérdida de datos.
  No hay solución decidida: entre las opciones están avisar al usuario,
  recordar la exportación o usar un respaldo fuera del navegador. Verificación:
  la medida acordada queda en `ESPECIFICACION_FUNCIONAL.md` y `DECISIONES.md`, y
  se prueba que los datos se pueden recuperar.

- **M-010:** origen PD-02. Motivo: hoy no hay cuentas ni autenticación (A-03).
  Resultado esperado: decidir si se necesitan cuentas en el futuro y, en caso
  afirmativo, definir alcance y forma de acceso. No hay acuerdo todavía.
  Verificación: la decisión queda registrada en `DECISIONES.md` y los documentos
  relacionados dejan de describir la app como sin cuentas solo si así se acuerda.

- **M-011:** origen PD-03. Motivo: no está definido dónde ni cómo se publicará
  TaskFlowDB. Resultado esperado: decidir hosting, dominio y forma de publicación.
  No hay acuerdo todavía; `ARQUITECTURA.md` solo dice que el costo de hosting no
  está decidido. Verificación: la decisión queda en `DECISIONES.md` y se
  actualiza el costo en `ARQUITECTURA.md`.

- **M-012:** origen PD-04. Motivo: `PRD.md` propone métricas (proyectos y tareas
  creadas, uso de las cuatro vistas y frecuencia de exportaciones) pero sin
  metas numéricas. Resultado esperado: definir metas para esas métricas o
  reemplazarlas. No hay acuerdo todavía. Verificación: `PRD.md` deja de remitir
  a PD-04 y las metas aparecen con su periodo de medición.

- **M-013:** origen PD-05. Motivo: `importData` solo valida que `projects` y
  `tasks` sean arreglos, no revisa `app` ni `version`, y reemplaza todos los
  datos. Resultado esperado: validar el origen y la versión del respaldo y
  decidir qué hacer con formatos futuros o inválidos sin borrar los datos
  actuales. No hay acuerdo todavía. Verificación: importar respaldos con
  versión desconocida, sin `app` y con campos faltantes; ninguno debe dejar la
  app sin datos.

- **M-014:** origen PD-06. Motivo: hay una sola ruta y la vista activa vuelve a
  Árbol al recargar; no hay enlaces profundos ni historial. Resultado esperado:
  decidir si cada vista tendrá URL propia y si se recordará al recargar. No hay
  acuerdo todavía. Verificación: la decisión queda en `DECISIONES.md` y
  `SITE-MAP.md` deja de remitir a PD-06.

- **M-015:** origen A-12 de `DECISIONES.md`. Tipo código y documentación.
  Motivo: los datos de TaskFlowDB vivían en IndexedDB de un solo navegador;
  A-12 acordó PocketBase como backend para poder publicar la app como web app y
  no depender de ese almacenamiento local. Resultado esperado: sustituir Dexie
  por el cliente de PocketBase, crear las colecciones `projects` y `tasks` y
  actualizar los documentos. Decisión de alcance: por pedido de César se migró
  solo la capa de datos, sin login y sin migrar datos previos; PocketBase arranca
  vacío con «Personal» y las tareas de ejemplo. Resolución: se agregó el SDK
  `pocketbase` ^0.29.0, se desinstaló Dexie y se eliminó `src/lib/db.ts`;
  `src/lib/pocketbase.ts` expone `pb` y `repo`; `src/store/task-store.ts` usa ese
  repositorio y conserva las 11 acciones y el límite `MAX_DEPTH = 9`; la
  migración `pb_migrations/1795046400_init_collections.js` crea ambas colecciones
  con reglas abiertas mientras no haya login; `.gitignore` excluye `.env*.local`
  y `pb_data/`. `order` y `depth` quedaron opcionales porque PocketBase trata el
  0 como vacío en campos requeridos y las tareas raíz usan 0. `App` muestra un
  aviso si falla la conexión. Archivos tocados: `package.json`,
  `package-lock.json`, `src/lib/db.ts` (eliminado), `src/lib/pocketbase.ts`
  (nuevo), `src/store/task-store.ts`, `src/components/app.tsx`, `.gitignore`,
  `pb_migrations/1795046400_init_collections.js`, `README.md` y los documentos
  de `Docs/`. Verificación: `npm run build` pasó; la API de PocketBase aceptó
  una tarea raíz (`order` y `depth` en 0) y una hija, se leyeron con su jerarquía
  y se borraron; la base quedó en 0 proyectos y 0 tareas. El 20 de noviembre de
  2026 César probó la app en navegador con Ctrl+F5 en el puerto 3001: la tarea
  persistió al recargar, el aviso apareció al apagar PocketBase, los datos
  volvieron al encenderlo y exportar e importar el JSON funcionaron. Sigue
  pendiente: inicio de sesión (M-010) y alojamiento (M-011).

- **M-016:** petición de César del 20 de noviembre de 2026. Tipo código y
  documentación. Motivo: la barra lateral muestra hoy una lista plana de
  proyectos; no se pueden agrupar (por ejemplo, «Trabajo» y «Personal»), ni
  ocultar un grupo, ni borrarlo, y tampoco hay forma de borrar un proyecto.
  Resultado esperado: crear familias de proyectos, verlas en la barra lateral,
  ocultarlas y borrarlas. Al ocultar, solo cambia lo que se ve; al borrar, se
  decide qué pasa con los proyectos que contiene.

  Acuerdos de César del 20 de noviembre de 2026: un proyecto pertenece a una
  sola familia o a «Sin familia»; borrar una familia deja sus proyectos sin
  familia y conserva sus tareas; el chevron abre o cierra la lista y el botón
  de ojo oculta la familia también en Árbol, Kanban, Gantt y Calendario;
  archivar oculta y conserva; las familias se guardan en PocketBase; cada
  familia tiene botón de exportación; los proyectos sin familia quedan en un
  grupo fijo; renombrar es con doble clic o lápiz; mover un proyecto es
  arrastrándolo a la familia; borrar proyecto pide confirmación; las familias
  tienen color de la paleta de seis y se reordenan arrastrando; si el proyecto
  activo queda oculto se pasa al primero visible; importar crea las familias
  del respaldo.

  Resolución: nueva migración `1795050000_families.js` con la colección
  `families` y los campos `familyId` y `archived` en `projects`. La barra lateral
  muestra las familias con chevron, color, contador, ojo, lápiz, descarga,
  papelera y botón +; el grupo «Sin familia» queda al final. El store agregó
  doce acciones y exporta e importa `families` en versión 2 del JSON.
  Archivos tocados: `pb_migrations/1795050000_families.js`, `src/lib/types.ts`,
  `src/lib/pocketbase.ts`, `src/store/task-store.ts`,
  `src/components/sidebar.tsx`, `Docs/MODELO_DE_DATOS.md`,
  `Docs/ESPECIFICACION_FUNCIONAL.md`, `Docs/SITE-MAP.md`, `Docs/MEJORAS.md`,
  `Docs/ROADMAP.md` y `Docs/CHANGELOG.md`. Verificación: `npm run build` pasó;
  la migración se aplicó al reiniciar PocketBase y la colección `families`
  respondió HTTP 200. César probó la app en navegador con Ctrl+F5 el 20 de
  noviembre de 2026: carga sin error, crear familias y cambiar colores,
  renombrar con doble clic o lápiz, arrastrar proyectos y reordenar familias,
  chevron, archivar y restaurar proyectos. Al ocultar una familia, sus
  proyectos desaparecen y el activo pasa al primero visible; como las vistas
  muestran un solo proyecto a la vez, César pidió M-021 para ver todos los
  proyectos al mismo tiempo. No reportó la prueba de exportar una familia ni
  la de borrar una familia.

- **M-017:** petición de César del 20 de noviembre de 2026. Tipo documentación.
  Motivo: `Docs/ESPECIFICACION_FUNCIONAL.md` línea 27 afirma que el `id` se
  genera con `crypto.randomUUID()`, pero desde M-015 los ids los genera
  PocketBase. Resultado esperado: la tabla del área 2 diga que el id lo asigna
  PocketBase. Resolución: la fila `id` ahora dice que lo genera PocketBase.
  Archivo tocado: `Docs/ESPECIFICACION_FUNCIONAL.md`. Verificación: comparar esa
  fila con `src/lib/pocketbase.ts` y
  `src/store/task-store.ts`, donde ya no aparece `crypto.randomUUID()`.

- **M-018:** petición de César del 20 de noviembre de 2026. Tipo código y
  documentación. Motivo: `src/lib/utils.ts` línea 28 dice «Sirve para validar
  el límite de 6», pero desde M-004 el límite es 10 con `MAX_DEPTH = 9`.
  Resultado esperado: el comentario diga el límite correcto o deje de citar un
  número. Resolución: el comentario dice «MAX_DEPTH» y ya no cita un número.
  Archivo tocado: `src/lib/utils.ts`. Verificación: leer el comentario y
  compararlo con `MAX_DEPTH = 9` en `src/store/task-store.ts`; `npm run build`
  debe seguir pasando.

- **M-019:** petición de César del 20 de noviembre de 2026. Tipo documentación.
  Motivo: `Docs/SITE-MAP.md` línea 37 dice que mientras cargan los datos se
  muestra «Cargando…», pero desde M-015 `App` también muestra «No se pudo
  conectar con PocketBase.» cuando falla la conexión. Resultado esperado: el
  documento mencione ambos estados. Resolución: la sección 2 menciona los dos
  mensajes. Archivo tocado: `Docs/SITE-MAP.md`. Verificación: comparar con
  `src/components/app.tsx`; apagar PocketBase,
  recargar con Ctrl+F5 y comprobar que aparece el aviso.

- **M-020:** petición de César del 20 de noviembre de 2026. Tipo código, datos
  y documentación. Motivo: no hay controles para poner o cambiar `startDate` y
  `dueDate`; las tareas nuevas salen sin fechas, en Gantt aparecen por
  `createdAt` y en Calendario no aparecen.

  Acuerdos de César del 20 de noviembre de 2026: un botón tipo chevron en
  proyectos y tareas abre un menú con cuatro fechas — registro, inicio,
  estimada de finalización y real de término — mostradas en formato
  `dd/mm/aa`. La fecha de registro es automática y de solo lectura; las otras
  tres se editan y se pueden limpiar; la real se llena con hoy al marcar la
  tarea como hecha y se limpia al desmarcarla. No se valida que el inicio sea
  posterior a la estimada. El chevron aparece en las cuatro vistas y en la
  barra lateral. El Calendario solo consulta: no crea tareas al hacer clic en
  un día. Las fechas se guardan en PocketBase y en el JSON como `yyyy-MM-dd`.
  Gantt usa la fecha real de término con prioridad sobre la estimada.

  Resolución: migración `1795051000_dates.js` agrega `startDate`, `dueDate` y
  `completedAt` a `projects` y `completedAt` a `tasks`. Nuevos `src/lib/dates.ts`
  (formato `dd/mm/aa`) y `src/components/date-menu.tsx` (menú reutilizable);
  el store agrega `updateProject` y llena la fecha real al marcar hecha. El
  chevron se integró en `Sidebar` y en Árbol, Kanban, Gantt y Calendario;
  `taskEnd` de Gantt prioriza `completedAt`. El respaldo pasa a versión 3 y
  `importData` acepta respaldos anteriores sin las fechas nuevas. Archivos
  tocados: la migración, `date-menu.tsx`, `dates.ts`, `types.ts`,
  `pocketbase.ts`, `task-store.ts`, `sidebar.tsx`, las cuatro vistas y los
  seis documentos de `Docs/`. Verificación: `npm run build` pasó; falta aplicar
  la migración reiniciando PocketBase y la prueba en navegador con Ctrl+F5
  (abrir el chevron en proyectos y en las cuatro vistas, editar y limpiar
  fechas, marcar hecha, comprobar Gantt y Calendario, recargar y exportar).

- **M-021:** petición de César del 20 de noviembre de 2026 al probar M-016.
  Tipo código y documentación. Motivo: hoy las cuatro vistas muestran solo el
  proyecto activo, así que el botón de ojo de una familia apenas cambia lo que
  se ve: al ocultarla, el store pasa al primer proyecto visible. Resultado
  esperado: las vistas muestren las tareas de todos los proyectos visibles al
  mismo tiempo, y el ojo de cada familia oculte o muestre sus proyectos en
  Árbol, Kanban, Gantt y Calendario. «Sin familia» sigue siempre visible y los
  proyectos archivados siguen ocultos salvo «Ver archivados». Pendiente de
  decidir: cómo se identifica el proyecto de cada tarea en las vistas (color,
  etiqueta o agrupación), si el Árbol agrupa por proyecto o mezcla las tareas,
  y qué pasa con el proyecto activo y el botón + al crear tareas. Archivos a
  tocar: `src/components/views/tree-view.tsx`,
  `src/components/views/kanban-view.tsx`, `src/components/views/gantt-view.tsx`,
  `src/components/views/calendar-view.tsx`, `src/store/task-store.ts`,
  `Docs/ESPECIFICACION_FUNCIONAL.md` y `Docs/SITE-MAP.md`. No se implementa
  hasta que César lo pida y se decidan esos puntos. Verificación: crear dos
  proyectos visibles, comprobar que sus tareas aparecen juntas en las cuatro
  vistas, ocultar una familia y comprobar que solo desaparecen sus tareas,
  mostrarla y comprobar que vuelven, recargar con Ctrl+F5 y confirmar que
  persiste.

- **M-022:** petición de César del 20 de noviembre de 2026 al probar M-020.
  Tipo código y documentación. Motivo: las familias se pueden renombrar con
  doble clic en el nombre y con un botón de lápiz, pero el nombre de los
  proyectos no se puede cambiar una vez creados. Resultado esperado: que el
  nombre del proyecto se edite igual que el de las familias: doble clic en el
  nombre abre la edición, Enter guarda, Escape cancela, y también hay un botón
  con icono de lápiz.

  Resolución: el store agregó la acción `renameProject`, que reutiliza
  `updateProject` para escribir solo `name` en PocketBase. En `Sidebar`, la fila
  del proyecto muestra un campo de edición al hacer doble clic en el nombre o al
  pulsar el lápiz; Enter y la pérdida de foco guardan, Escape cancela, y el
  arrastre se desactiva mientras se edita. No hizo falta migración: `name` ya
  existía en la colección `projects`. Archivos tocados: `src/store/task-store.ts`,
  `src/components/sidebar.tsx`, `Docs/ESPECIFICACION_FUNCIONAL.md`,
  `Docs/MEJORAS.md`, `Docs/ROADMAP.md` y `Docs/CHANGELOG.md`. Verificación:
  `npm run build` pasó; falta la prueba en navegador con Ctrl+F5 (renombrar con
  doble clic y con el lápiz, Enter, Escape y recargar para confirmar que persiste).

- **M-023:** petición de César del 20 de noviembre de 2026. Tipo código y
  documentación. Motivo: la barra lateral tiene un ancho fijo de 16 rem (`w-64`),
  así que los nombres largos de familias o proyectos se cortan y no se puede
  hacer más estrecha cuando estorba. Resultado esperado: el borde derecho de la
  barra se pueda arrastrar con el ratón para cambiar su ancho; al soltar, los
  nombres se muestran con el espacio disponible y la barra queda del tamaño
  elegido.

  Acuerdos de César del 20 de noviembre de 2026: el ancho se guarda en
  `localStorage` para que sobreviva a Ctrl+F5, con un mínimo de 10 rem y un
  máximo de 28 rem.

  Resolución: `Sidebar` dejó de usar la clase fija `w-64` y aplica su ancho con
  un estilo en rem. Un tirador en el borde derecho captura el puntero, calcula
  el ancho desde la posición de `clientX`, lo limita entre 10 y 28 rem y lo
  guarda en `localStorage` con la clave `tf-sidebar-width` al soltar. Mientras
  se arrastra se desactiva la selección de texto. No hubo migración ni cambios
  en PocketBase. Archivos tocados: `src/components/sidebar.tsx`,
  `Docs/ESPECIFICACION_FUNCIONAL.md`, `Docs/SITE-MAP.md`, `Docs/MEJORAS.md`,
  `Docs/ROADMAP.md` y `Docs/CHANGELOG.md`. Verificación: `npm run build` pasó y
  el servidor de desarrollo sigue respondiendo en el puerto 3001. César probó
  la app en navegador con Ctrl+F5 el 21 de noviembre de 2026: el tirador
  aparece al pasar el ratón, la barra ensancha y estrecha al arrastrar, respeta
  los límites de 10 y 28 rem, el ancho persiste al recargar y los botones de la
  barra siguen funcionando con cualquier ancho.
