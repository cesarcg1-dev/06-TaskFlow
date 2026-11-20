# TaskFlowDB — Especificación funcional

**Versión:** 0.1 · **Fecha:** 19 de noviembre de 2026 · **Estado:** describe el comportamiento actual del código

## Índice

- [1. Proyectos](#1-proyectos)
- [2. Tareas](#2-tareas)
- [3. Jerarquía y límite de 10 niveles](#3-jerarquía-y-límite-de-10-niveles)
- [4. Arrastrar y soltar](#4-arrastrar-y-soltar)
- [5. Vistas](#5-vistas)
- [6. Respaldo: exportar e importar](#6-respaldo-exportar-e-importar)
- [7. Modo oscuro](#7-modo-oscuro)
- [8. Primer arranque](#8-primer-arranque)

## 1. Proyectos

- Se pueden crear proyectos y elegir cuál está activo.
- Cada proyecto tiene `id`, `name`, `color` y `createdAt`.
- El color se asigna de una lista de seis colores según cuántos proyectos existan.
- Las tareas pertenecen a un proyecto; las vistas muestran solo el proyecto activo.

## 2. Tareas

| Campo | Regla |
|---|---|
| `id` | Identificador único generado con `crypto.randomUUID()` |
| `projectId` | Proyecto al que pertenece |
| `parentId` | `null` si es raíz; si no, el `id` de la tarea padre |
| `title` | Texto; por defecto «Nueva tarea» al crear desde el botón + |
| `status` | `todo`, `in-progress` o `done` |
| `startDate` | `yyyy-MM-dd` o `null` |
| `dueDate` | `yyyy-MM-dd` o `null` |
| `order` | Posición entre hermanos, empezando en 0 |
| `depth` | Nivel: 0 a 9 |
| `collapsed` | Si sus hijos están ocultos en el Árbol |
| `createdAt` | Marca de tiempo de creación |

- Doble clic en el Árbol renombra la tarea.
- Al borrar una tarea se borra todo su subárbol.
- El progreso de una rama se calcula contando solo las hojas: cuántas están
  `done` entre el total de hojas.

## 3. Jerarquía y límite de 10 niveles

- `MAX_DEPTH = 9`: con niveles 0 a 9 son 10 niveles en total.
- `addTask` no crea la tarea si el nivel calculado supera 9.
- En la zona `inside`, `moveTask` rechaza mover una rama si
  `nivel del destino + 1 + altura del subárbol arrastrado > 9`.
- En las zonas `before` y `after`, `moveTask` rechaza el movimiento si
  `nivel del destino + altura del subárbol arrastrado > 9`.
- No se puede mover una tarea dentro de sí misma ni de alguno de sus
  descendientes.
- Después de mover una rama se recalcula el `depth` de todo el subárbol.

## 4. Arrastrar y soltar

En la vista Árbol, al soltar una tarea sobre otra hay tres zonas:

| Zona | Efecto |
|---|---|
| `inside` (centro) | La tarea arrastrada se vuelve hija de la destino |
| `before` (borde superior) | Se inserta antes que la destino, como hermana |
| `after` (borde inferior) | Se inserta después que la destino, como hermana |

En Kanban, arrastrar una tarjeta entre columnas cambia su `status`.

## 5. Vistas

| Vista | Qué muestra |
|---|---|
| Árbol | Tareas anidadas con chevron para expandir/colapsar, botón + para subtarea y arrastrar para reordenar |
| Kanban | Columnas por estado (`todo`, `in-progress`, `done`) con tarjetas arrastrables |
| Gantt | Barras por fecha de inicio/vencimiento de las tareas visibles; una línea roja marca hoy. Si faltan las dos fechas, se usa `createdAt` tanto para el inicio como para el fin |
| Calendario | Tareas agrupadas por fecha de vencimiento |

Las cuatro vistas leen y escriben el mismo estado. Cambiar de vista no cambia
los datos.

## 6. Respaldo: exportar e importar

- Exportar descarga `taskflowdb-backup-AAAA-MM-DD.json` con:

```json
{
  "app": "taskflowdb",
  "version": 1,
  "exportedAt": "2026-11-19T00:00:00.000Z",
  "projects": [],
  "tasks": []
}
```

- Importar exige que `projects` y `tasks` sean arreglos; si no, lanza
  «Formato inválido» y `Sidebar` muestra el aviso «El archivo no es un respaldo
  válido de TaskFlowDB.».
- La importación **reemplaza** todos los proyectos y tareas actuales.

## 7. Modo oscuro

- El botón de la luna alterna el tema.
- La elección se guarda en `localStorage` con la clave `tf-dark`.

## 8. Primer arranque

Si no hay proyectos guardados, la app crea uno llamado **Personal** con tareas
de ejemplo, entre ellas una rama que llega al sexto nivel, dentro del límite
de diez.
