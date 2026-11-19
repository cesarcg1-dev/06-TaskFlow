# TaskFlow — Decisiones

**Versión:** 0.1 · **Fecha:** 19 de noviembre de 2026

Antes de cambiar un acuerdo, se actualiza este archivo.

## Índice

- [Acuerdos constatados](#acuerdos-constatados)
- [Pendientes](#pendientes)

## Acuerdos constatados

Son decisiones ya visibles en el código o en el `README.md`; no son propuestas.

| ID | Acuerdo |
|---|---|
| A-01 | La jerarquía de tareas llega hasta 10 niveles (`depth` de 0 a 9); el límite se valida al crear y al mover en las tres zonas |
| A-02 | Los datos se guardan en IndexedDB con Dexie, sin backend |
| A-03 | La app es local: no hay cuentas de usuario ni autenticación |
| A-04 | Hay una sola ruta; las cuatro vistas se alternan con estado local |
| A-05 | El estado global se maneja con Zustand |
| A-06 | El respaldo es un archivo JSON exportado e importado manualmente |
| A-07 | El progreso de una rama cuenta solo las tareas hoja |
| A-08 | El primer arranque crea el proyecto «Personal» con datos de ejemplo |
| A-09 | El tema oscuro se guarda en `localStorage` (`tf-dark`) |
| A-10 | Los archivos `.md` de `Docs/` son la documentación oficial |
| A-11 | La estructura de esta documentación toma como referencia la de Máquina Útil (MU) |

## Pendientes

| ID | Tema |
|---|---|
| PD-01 | Qué hacer para no perder datos al borrar los datos del sitio |
| PD-02 | Si se necesitarán cuentas de usuario en algún momento |
| PD-03 | Dónde y cómo se publicará la app |
| PD-04 | Metas numéricas de éxito |
| PD-05 | Control de versiones y validación al importar JSON |
| PD-06 | Si las vistas deben tener URL propia o historial |
