# TaskFlowDB — Modelo de datos

**Versión:** 0.4 · **Fecha:** 20 de noviembre de 2026 · **Estado:** describe las colecciones de PocketBase

## Índice

- [1. Almacenamiento](#1-almacenamiento)
- [2. Colección `families`](#2-colección-families)
- [3. Colección `projects`](#3-colección-projects)
- [4. Colección `tasks`](#4-colección-tasks)
- [5. Índices](#5-índices)
- [6. Formato de respaldo](#6-formato-de-respaldo)

## 1. Almacenamiento

PocketBase guarda los datos en SQLite. El esquema inicial está en
`pb_migrations/1795046400_init_collections.js`, el de las familias en
`pb_migrations/1795050000_families.js` y el de las fechas en
`pb_migrations/1795051000_dates.js`; se aplica al iniciar el servidor. Los
datos quedan en `TaskFlowDB/pocketbase/pb_data`, fuera del repo.

El cliente usa `src/lib/pocketbase.ts`: `pb` es la instancia del SDK y `repo`
expone las operaciones. Los tipos del cliente siguen en `src/lib/types.ts`.

Los ids los asigna PocketBase (15 caracteres), no `crypto.randomUUID`. Al
importar un respaldo se reescriben las referencias `familyId`, `projectId` y
`parentId` con los ids nuevos.

## 2. Colección `families`

Definida como `Family` en `src/lib/types.ts`.

| Campo en PocketBase | Tipo | Cliente | Descripción |
|---|---|---|---|
| `id` | text (clave) | `id` | Generado por PocketBase |
| `name` | text, requerido, máx. 200 | `name` | Nombre de la familia |
| `color` | text, requerido, máx. 20 | `color` | Color hexadecimal de la paleta de seis |
| `position` | number | `position` | Orden entre familias; 0 es válido |
| `hidden` | bool | `hidden` | Si sus proyectos están ocultos en las vistas |
| `createdAt` | number, requerido | `createdAt` | Marca de tiempo de creación |

Un proyecto pertenece a una sola familia o a ninguna: en ese caso queda en el
grupo fijo «Sin familia». Al borrar una familia, sus proyectos conservan sus
tareas y quedan con `familyId` vacío.

## 3. Colección `projects`

Definida como `Project` en `src/lib/types.ts`.

| Campo en PocketBase | Tipo | Cliente | Descripción |
|---|---|---|---|
| `id` | text (clave) | `id` | Generado por PocketBase |
| `name` | text, requerido, máx. 200 | `name` | Nombre del proyecto |
| `color` | text, requerido, máx. 20 | `color` | Color hexadecimal |
| `familyId` | text, máx. 100 | `familyId: string \| null` | Familia; `""` en PocketBase se lee como `null` |
| `archived` | bool | `archived` | Si el proyecto está archivado |
| `startDate` | text, máx. 10 | `startDate: string \| null` | ISO `yyyy-MM-dd`; `""` se lee como `null` |
| `dueDate` | text, máx. 10 | `dueDate: string \| null` | ISO `yyyy-MM-dd`; `""` se lee como `null` |
| `completedAt` | text, máx. 10 | `completedAt: string \| null` | ISO `yyyy-MM-dd`; `""` se lee como `null` |
| `createdAt` | number, requerido | `createdAt` | Marca de tiempo de creación; origen de la fecha de registro |

## 4. Colección `tasks`

Definida como `Task` en `src/lib/types.ts`.

| Campo en PocketBase | Tipo | Cliente | Descripción |
|---|---|---|---|
| `id` | text (clave) | `id` | Generado por PocketBase |
| `projectId` | text, requerido | `projectId` | Proyecto dueño |
| `parentId` | text, máx. 100 | `parentId: string \| null` | Padre; `""` en PocketBase se lee como `null` |
| `title` | text, requerido, máx. 500 | `title` | Texto de la tarea |
| `status` | select, requerido, 1 valor | `status` | `todo`, `in-progress` o `done` |
| `startDate` | text, máx. 10 | `startDate: string \| null` | ISO `yyyy-MM-dd`; `""` se lee como `null` |
| `dueDate` | text, máx. 10 | `dueDate: string \| null` | ISO `yyyy-MM-dd`, fecha estimada |
| `completedAt` | text, máx. 10 | `completedAt: string \| null` | ISO `yyyy-MM-dd`, fecha real de término |
| `order` | number | `order` | Posición entre hermanos; 0 es válido |
| `depth` | number | `depth` | Nivel de 0 a 9; 0 es válido |
| `collapsed` | bool | `collapsed` | Hijos ocultos en el Árbol |
| `createdAt` | number, requerido | `createdAt` | Marca de tiempo de creación |

`order`, `depth` y `position` no son requeridos: si lo fueran, un `0` se
consideraría «vacío» y las tareas raíz o la primera familia no se podrían crear.

## 5. Índices

Creados por las migraciones:

```
CREATE INDEX idx_families_name ON families (name)
CREATE INDEX idx_projects_name ON projects (name)
CREATE INDEX idx_tasks_project_parent ON tasks (projectId, parentId)
CREATE INDEX idx_tasks_project_order ON tasks (projectId, `order`)
```

No hay campos de relación (`relation`) ni cascadas: `familyId`, `projectId` y
`parentId` son texto. La integridad depende del store, igual que antes.
`getChildren` sigue filtrando el arreglo en memoria.

## 6. Formato de respaldo

`exportData` genera un JSON versión 3 con `app`, `version`, `exportedAt`,
`families`, `projects` y `tasks`, con los tipos del cliente (`null` en fechas,
padre y familia). Las fechas se guardan como ISO `yyyy-MM-dd`; la interfaz
muestra `dd/mm/aa` mediante `src/lib/dates.ts`. `exportFamily` usa el mismo
formato, pero solo incluye una familia, sus proyectos y las tareas de esos
proyectos.

`importData` valida que `projects` y `tasks` sean arreglos, acepta respaldos
versión 1 sin `families` y versiones 1 y 2 sin `startDate`, `dueDate` ni
`completedAt` (esos campos se importan como `null`), limpia las tres colecciones
remotas, crea primero las familias, luego los proyectos y por último las tareas
ordenadas por `depth`, y reescribe los ids para conservar la jerarquía.
Reemplaza todo el contenido (ver PD-05).
