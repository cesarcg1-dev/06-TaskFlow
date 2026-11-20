# MEJORAS · TaskFlow

**Versión:** 0.4 · **Fecha:** 19 de noviembre de 2026 · **Estado:** M-001 a M-008 hechas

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
| M-001 | Documentación inicial de TaskFlow | Hecha |
| M-002 | Corregir las fuentes de datos documentadas de la vista Árbol | Hecha |
| M-003 | Corregir el diagrama de estructura del mapa de vistas | Hecha |
| M-004 | Aplicar el límite de 10 niveles también al mover tareas | Hecha |
| M-005 | Documentar las fechas por defecto en Gantt | Hecha |
| M-006 | Documentar el aviso al importar un respaldo inválido | Hecha |
| M-007 | Precisar el uso real del índice compuesto | Hecha |
| M-008 | Corregir el conteo de documentos en la verificación | Hecha |

## Notas

Las mejoras M-002 a M-008 se resolvieron el 19 de noviembre de 2026. Cada nota
conserva el motivo y la verificación originales.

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
  TaskFlow.». Resultado esperado: la sección 6 describa tanto el error interno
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
