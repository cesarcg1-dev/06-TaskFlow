# TaskFlowDB — Modelo de datos

**Versión:** 0.2 · **Fecha:** 19 de noviembre de 2026 · **Estado:** describe las colecciones de PocketBase

## Índice

- [1. Almacenamiento](#1-almacenamiento)
- [2. Colección `projects`](#2-colección-projects)
- [3. Colección `tasks`](#3-colección-tasks)
- [4. Índices](#4-índices)
- [5. Formato de respaldo](#5-formato-de-respaldo)

## 1. Almacenamiento

PocketBase guarda los datos en SQLite. El esquema se declara en
`pb_migrations/1795046400_init_collections.js` y se aplica al iniciar el
servidor. Los datos quedan en `TaskFlowDB/pocketbase/pb_data`, fuera del repo.

El cliente usa `src/lib/pocketbase.ts`: `pb` es la instancia del SDK y `repo`
expone las operaciones. Los tipos del cliente siguen en `src/lib/types.ts`.

Los ids los asigna PocketBase (15 caracteres), no `crypto.randomUUID`. Al
importar un respaldo se reescriben las referencias `projectId` y `parentId` con
los ids nuevos.

## 2. Colección `projects`

Definida como `Project` en `src/lib/types.ts`.

| Campo en PocketBase | Tipo | Cliente | Descripción |
|---|---|---|---|
| `id` | text (clave) | `id` | Generado por PocketBase |
| `name` | text, requerido, máx. 200 | `name` | Nombre del proyecto |
| `color` | text, requerido, máx. 20 | `color` | Color hexadecimal |
| `createdAt` | number, requerido | `createdAt` | Marca de tiempo de creación |

## 3. Colección `tasks`

Definida como `Task` en `src/lib/types.ts`.

| Campo en PocketBase | Tipo | Cliente | Descripción |
|---|---|---|---|
| `id` | text (clave) | `id` | Generado por PocketBase |
| `projectId` | text, requerido | `projectId` | Proyecto dueño |
| `parentId` | text, máx. 100 | `parentId: string \| null` | Padre; `""` en PocketBase se lee como `null` |
| `title` | text, requerido, máx. 500 | `title` | Texto de la tarea |
| `status` | select, requerido, 1 valor | `status` | `todo`, `in-progress` o `done` |
| `startDate` | text, máx. 10 | `startDate: string \| null` | ISO `yyyy-MM-dd`; `""` se lee como `null` |
| `dueDate` | text, máx. 10 | `dueDate: string \| null` | ISO `yyyy-MM-dd`; `""` se lee como `null` |
| `order` | number | `order` | Posición entre hermanos; 0 es válido |
| `depth` | number | `depth` | Nivel de 0 a 9; 0 es válido |
| `collapsed` | bool | `collapsed` | Hijos ocultos en el Árbol |
| `createdAt` | number, requerido | `createdAt` | Marca de tiempo de creación |

`order` y `depth` no son requeridos en PocketBase: si lo fueran, un `0` se
consideraría «vacío» y las tareas raíz no se podrían crear.

## 4. Índices

Creados por la migración:

```
CREATE INDEX idx_projects_name ON projects (name)
CREATE INDEX idx_tasks_project_parent ON tasks (projectId, parentId)
CREATE INDEX idx_tasks_project_order ON tasks (projectId, `order`)
```

No hay campos de relación (`relation`) ni cascadas: `projectId` y `parentId`
son texto. La integridad de la jerarquía depende del store, igual que antes.
`getChildren` sigue filtrando el arreglo en memoria.

## 5. Formato de respaldo

`exportData` genera un JSON con `app`, `version`, `exportedAt`, `projects` y
`tasks`, con los tipos del cliente (`null` en fechas y padre). `importData`
valida que `projects` y `tasks` sean arreglos, limpia las dos colecciones
remotas, crea los proyectos y luego las tareas ordenadas por `depth`, y
reescribe los ids para conservar la jerarquía. Reemplaza todo el contenido
(ver PD-05).
