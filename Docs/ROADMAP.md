# TaskFlowDB — Roadmap

**Versión:** 0.9 · **Fecha:** 20 de noviembre de 2026 · **Estado:** etapas 0 y 2 completadas; etapa 1 con pruebas parciales; M-015 a M-020, M-022 y M-023 hechas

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

Situación al 20 de noviembre de 2026:

- **Etapa 0:** completada. La documentación inicial está revisada y corregida.
- **Etapa 1:** en curso. `npm run build` pasó. El 20 de noviembre se probaron en
  navegador con Ctrl+F5 la persistencia tras recargar, el aviso al apagar
  PocketBase, la recuperación al encenderlo y exportar/importar JSON. Falta
  probar la jerarquía de 10 niveles y las cuatro vistas.
- **Etapa 2:** completada para las mejoras M-002 a M-008.
- **Etapa 3:** pendiente; PD-01 a PD-06 siguen sin acuerdo en `DECISIONES.md`.
- **Etapa 4:** en curso; M-001 a M-008, M-015 a M-020, M-022 y M-023 figuran
  como `Hecha` en `MEJORAS.md`.
- **Trabajo TaskFlowDB:** M-015 migró la capa de datos a PocketBase y quedó
  verificada en navegador. M-016 agregó familias de proyectos en la barra
  lateral; M-017 a M-019 corrigieron tres textos desactualizados. Siguen
  pendientes el inicio de sesión (M-010), la mejora M-021 y decidir el
  alojamiento (M-011). La migración de M-016 quedó aplicada al reiniciar
  PocketBase y César probó la app en navegador con Ctrl+F5; las vistas siguen
  mostrando un solo proyecto, por eso se registró M-021. M-020 agregó el menú
  de cuatro fechas y su migración ya quedó aplicada; César probó los pasos 1 a 7
  en navegador y falta el 8 (exportar JSON). M-022 permitió renombrar proyectos
  con doble clic y lápiz; falta probarlo en navegador. M-023 hizo redimensionable
  la barra lateral con arrastre, límites de 10 a 28 rem y guardado en
  `localStorage`; César la probó en navegador con Ctrl+F5 el 21 de noviembre y
  los cinco pasos funcionaron.

## Regla de avance

No se avanza a una etapa superior si queda un pendiente que la bloquee. Las
mejoras se registran en `MEJORAS.md` antes de ejecutarse.
