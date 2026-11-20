# TaskFlowDB — Modelo de datos

**Versión:** 0.1 · **Fecha:** 19 de noviembre de 2026 · **Estado:** describe el esquema real de Dexie

## Índice

- [1. Almacenamiento](#1-almacenamiento)
- [2. Tabla `projects`](#2-tabla-projects)
- [3. Tabla `tasks`](#3-tabla-tasks)
- [4. Índices](#4-índices)
- [5. Formato de respaldo](#5-formato-de-respaldo)

## 1. Almacenamiento

La clase `TaskFlowDB` extiende `Dexie` y abre la base `taskflowdb` en IndexedDB.
Está definida en `src/lib/db.ts`. Declarada en la versión 1 del esquema.

## 2. Tabla `projects`

Definida como `Project` en `src/lib/types.ts`.

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | `string` | Clave primaria, UUID |
| `name` | `string` | Nombre del proyecto |
| `color` | `string` | Color en formato hexadecimal |
| `createdAt` | `number` | Marca de tiempo de creación |

## 3. Tabla `tasks`

Definida como `Task` en `src/lib/types.ts`.

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | `string` | Clave primaria, UUID |
| `projectId` | `string` | Proyecto dueño |
| `parentId` | `string \| null` | Padre; `null` si es raíz |
| `title` | `string` | Texto de la tarea |
| `status` | `TaskStatus` | `todo`, `in-progress` o `done` |
| `startDate` | `string \| null` | ISO `yyyy-MM-dd` |
| `dueDate` | `string \| null` | ISO `yyyy-MM-dd` |
| `order` | `number` | Posición entre hermanos |
| `depth` | `number` | Nivel de 0 a 9 |
| `collapsed` | `boolean` | Hijos ocultos en el Árbol |
| `createdAt` | `number` | Marca de tiempo de creación |

## 4. Índices

Declarados en `db.ts`:

```
projects: id, name
tasks:    id, projectId, parentId, order, dueDate, [projectId+parentId]
```

El índice compuesto `[projectId+parentId]` está declarado, pero hoy no se
consulta: `getChildren` filtra el arreglo de tareas en memoria.

No hay claves foráneas ni restricciones en la base: la integridad de la
jerarquía depende del store.

## 5. Formato de respaldo

`exportData` genera un objeto `JSON` con `app`, `version`, `exportedAt`,
`projects` y `tasks`. `importData` valida solo que `projects` y `tasks` sean
arreglos, limpia ambas tablas y guarda lo importado.
