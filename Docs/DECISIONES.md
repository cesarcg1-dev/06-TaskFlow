# TaskFlowDB — Decisiones

**Versión:** 0.4 · **Fecha:** 19 de noviembre de 2026 · **Estado:** PocketBase implementado en datos; login y alojamiento pendientes

Antes de cambiar un acuerdo, se actualiza este archivo.

## Índice

- [Acuerdos constatados](#acuerdos-constatados)
- [Pendientes](#pendientes)

## Acuerdos constatados

Son decisiones ya visibles en el código o en el `README.md`; no son propuestas.

| ID | Acuerdo |
|---|---|
| A-01 | La jerarquía de tareas llega hasta 10 niveles (`depth` de 0 a 9); el límite se valida al crear y al mover en las tres zonas |
| A-02 | Los datos se guardan en IndexedDB con Dexie, sin backend — **superado por A-12**, implementado en M-015 |
| A-03 | La app no tiene cuentas de usuario ni autenticación — **vigente**: M-015 migró los datos, no el ingreso (ver M-010) |
| A-04 | Hay una sola ruta; las cuatro vistas se alternan con estado local |
| A-05 | El estado global se maneja con Zustand |
| A-06 | El respaldo es un archivo JSON exportado e importado manualmente — vigente mientras no haya cuentas |
| A-07 | El progreso de una rama cuenta solo las tareas hoja |
| A-08 | El primer arranque crea el proyecto «Personal» con datos de ejemplo |
| A-09 | El tema oscuro se guarda en `localStorage` (`tf-dark`) |
| A-10 | Los archivos `.md` de `Docs/` son la documentación oficial |
| A-11 | La estructura de esta documentación toma como referencia la de Máquina Útil (MU) |
| A-12 | **PocketBase es el backend de TaskFlowDB**: los datos se guardan en su base SQLite y se accede por API. Implementado en la capa de datos por M-015; las cuentas de usuario siguen pendientes (M-010) |

A-12 ya está aplicado a la capa de datos: `src/lib/db.ts` se eliminó, Dexie se
desinstaló y `src/store/task-store.ts` usa `src/lib/pocketbase.ts`. El esquema
está en `pb_migrations/`. Por decisión de César, el inicio de sesión quedó fuera
de M-015 y sigue registrado en M-010. Las reglas de acceso están abiertas de
forma temporal.

## Pendientes

| ID | Tema | Mejora | Resolución |
|---|---|---|---|
| PD-01 | Qué hacer para no perder datos al borrar los datos del sitio | M-009 | Sin resolver |
| PD-02 | Si se necesitarán cuentas de usuario en algún momento | M-010 | Sin resolver |
| PD-03 | Dónde y cómo se publicará la app | M-011 | Sin resolver |
| PD-04 | Metas numéricas de éxito | M-012 | Sin resolver |
| PD-05 | Control de versiones y validación al importar JSON | M-013 | Sin resolver |
| PD-06 | Si las vistas deben tener URL propia o historial | M-014 | Sin resolver |

La columna **Resolución** se llena cuando el pendiente se acuerde. Si la
resolución crea un acuerdo, se agrega una fila `A-xx` en la tabla de acuerdos y
se escribe ese ID en la resolución. Al resolverse, la mejora correspondiente en
`MEJORAS.md` pasa a `Hecha`.
