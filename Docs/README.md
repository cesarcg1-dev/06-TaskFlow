# TaskFlowDB — Documentación

**Versión:** 0.2 · **Fecha:** 19 de noviembre de 2026 · **Estado:** documentación inicial con backend acordado: PocketBase, pendiente de implementar

**TaskFlowDB** es un organizador personal de proyectos con tareas y subtareas
recursivas (hasta 10 niveles), con vistas de Árbol, Kanban, Gantt y Calendario.

Hoy los datos viven en IndexedDB por medio de Dexie, sin cuentas de usuario.
Por acuerdo A-12, el backend será PocketBase; la migración está registrada como
M-015 y todavía no se implementó.

La estructura y el estilo de esta documentación toman como referencia la
documentación de Máquina Útil (MU). El contenido describe TaskFlowDB.

## Índice

- [Documentos](#documentos)
- [Orden de lectura](#orden-de-lectura)
- [Reglas para mantener la documentación](#reglas-para-mantener-la-documentación)

## Documentos

Cada pregunta se responde en un solo archivo.

| Archivo | Responde a |
|---|---|
| `PRD.md` | ¿Por qué existe TaskFlowDB, para quién y qué incluye? |
| `ESPECIFICACION_FUNCIONAL.md` | ¿Qué reglas y comportamiento tiene la app? |
| `SITE-MAP.md` | ¿Cómo se conectan las vistas? |
| `ARQUITECTURA.md` | ¿Cómo está construida y qué límites tiene? |
| `MODELO_DE_DATOS.md` | ¿Qué datos se guardan y cómo? |
| `DECISIONES.md` | ¿Qué está acordado y qué falta por decidir? |
| `ROADMAP.md` | ¿En qué etapas se trabaja? |
| `MEJORAS.md` | ¿Qué mejoras se han registrado? |

## Orden de lectura

`README` → `PRD` → `ESPECIFICACION_FUNCIONAL` → `SITE-MAP` →
`ARQUITECTURA` → `MODELO_DE_DATOS` → `DECISIONES` → `ROADMAP` → `MEJORAS`

## Reglas para mantener la documentación

1. Los archivos `.md` de esta carpeta son la documentación oficial.
2. Cada dato vive en un solo archivo; los demás lo enlazan, no lo copian.
3. Lo que no esté decidido se registra como **pendiente** en `DECISIONES.md`.
4. Las propuestas técnicas no son decisiones hasta aprobarse en `DECISIONES.md`.
5. Antes de cambiar una decisión, se actualiza `DECISIONES.md`.
6. Todo documento empieza con un índice. Al agregar, renombrar o quitar una
   sección, se actualiza el índice.
7. Los acuerdos se numeran `A-xx`, los pendientes `PD-xx` y las mejoras
   `M-xx` (ver `MEJORAS.md`).
