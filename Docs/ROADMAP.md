# TaskFlowDB — Roadmap

**Versión:** 0.3 · **Fecha:** 19 de noviembre de 2026 · **Estado:** etapas 0 y 2 completadas; etapa 1 pendiente de prueba en navegador; M-015 hecha

Cada etapa termina cuando se cumple su condición. Los temas sin decidir se
registran en `DECISIONES.md`.

## Índice

- [Etapas propuestas](#etapas-propuestas)
- [Estado actual](#estado-actual)
- [Regla de avance](#regla-de-avance)

## Etapas propuestas

| Etapa | Trabajo | Listo cuando |
|---|---|---|
| 0. Documentación | Documentar qué hace y cómo está hecha TaskFlowDB | Los documentos de `Docs/` estén revisados |
| 1. Verificación | Probar las reglas de la jerarquía, las cuatro vistas y el respaldo JSON | Cada regla de `ESPECIFICACION_FUNCIONAL.md` tenga una prueba que pase |
| 2. Corrección | Atender los fallos encontrados en la verificación | No queden fallos que bloqueen el uso básico |
| 3. Decisiones | Resolver los pendientes PD-01 a PD-06 | Cada pendiente tenga acuerdo o esté descartado |
| 4. Mejoras | Registrar y ejecutar mejoras nuevas en `MEJORAS.md` | Cada mejora tenga resultado y forma de verificación |

## Estado actual

Situación al 19 de noviembre de 2026:

- **Etapa 0:** completada. La documentación inicial está revisada y corregida.
- **Etapa 1:** `npm run build` pasó. Falta probar en navegador la jerarquía, las
  cuatro vistas y exportar/importar (recordar Ctrl+F5).
- **Etapa 2:** completada para las mejoras M-002 a M-008.
- **Etapa 3:** pendiente; PD-01 a PD-06 siguen sin acuerdo en `DECISIONES.md`.
- **Etapa 4:** en curso; M-001 a M-008 y M-015 figuran como `Hecha` en `MEJORAS.md`.
- **Trabajo TaskFlowDB:** M-015 migró la capa de datos a PocketBase. Falta la
  prueba en navegador (Ctrl+F5), el inicio de sesión (M-010) y decidir el
  alojamiento (M-011).

## Regla de avance

No se avanza a una etapa superior si queda un pendiente que la bloquee. Las
mejoras se registran en `MEJORAS.md` antes de ejecutarse.
