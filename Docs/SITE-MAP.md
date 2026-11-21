# TaskFlowDB — Mapa de vistas

**Versión:** 0.4 · **Fecha:** 20 de noviembre de 2026 · **Estado:** describe la estructura actual

## Índice

- [1. Estructura general](#1-estructura-general)
- [2. Componentes persistentes](#2-componentes-persistentes)
- [3. Vistas](#3-vistas)
- [4. Navegación](#4-navegación)

## 1. Estructura general

TaskFlowDB tiene una sola ruta (`/`). No hay una URL distinta por vista: la vista
activa se guarda en el estado local del componente `App`.

```
/  →  App
       ├── Sidebar
       └── div (columna)
             ├── TopBar
             └── main
                   ├── TreeView
                   ├── KanbanView
                   ├── GanttView
                   └── CalendarView
```

## 2. Componentes persistentes

| Componente | Archivo | Función |
|---|---|---|
| `App` | `src/components/app.tsx` | Carga los datos, controla la vista activa y el tema |
| `Sidebar` | `src/components/sidebar.tsx` | Familias y proyectos, archivar, exportar e importar |
| `TopBar` | `src/components/topbar.tsx` | Cambiar de vista y botón de modo oscuro |
| `DateMenu` | `src/components/date-menu.tsx` | Menú chevron con las cuatro fechas de proyectos y tareas |

Mientras cargan los datos se muestra el texto «Cargando…». Si PocketBase no
responde, se muestra «No se pudo conectar con PocketBase.» y una pista para
revisar la dirección de `.env.local`.

La barra lateral organiza los proyectos en familias. Cada familia muestra una
cabecera con chevron, color, nombre, contador y controles para renombrar,
ocultar, exportar y borrar; el grupo fijo «Sin familia» queda al final. Los
proyectos se pueden archivar, restaurar desde «Ver archivados», borrar y
arrastrar entre familias. Las familias también se pueden reordenar arrastrando
su cabecera. Cada proyecto, además, tiene un chevron que abre `DateMenu` con sus
cuatro fechas. El borde derecho de la barra tiene un tirador para cambiar su
ancho entre 10 y 28 rem; el valor se guarda en `localStorage`.

## 3. Vistas

| ID | Vista | Archivo | Fuente de datos |
|---|---|---|---|
| V-01 | Árbol | `src/components/views/tree-view.tsx` | `useTaskStore` + `getChildren`, `subtreeStats` |
| V-02 | Kanban | `src/components/views/kanban-view.tsx` | `useTaskStore`, agrupa por `status` |
| V-03 | Gantt | `src/components/views/gantt-view.tsx` | `useTaskStore` + `flattenVisible` |
| V-04 | Calendario | `src/components/views/calendar-view.tsx` | `useTaskStore`, agrupa por `dueDate` |

Las cuatro vistas incluyen el chevron de `DateMenu` en cada tarea para ver y
editar sus fechas sin salir de la vista. Gantt prioriza la fecha real de
término para el fin de la barra; Calendario sigue agrupando por la estimada y
no crea tareas al hacer clic en un día.

Los componentes visuales reutilizables están en `src/components/ui/`
(`button`, `card`, `badge`, `progress`).

## 4. Navegación

- La vista activa cambia desde `TopBar`; el valor se guarda en `useState` dentro
  de `App` y vuelve a Árbol al recargar la página.
- El proyecto activo se elige en `Sidebar` y vive en `useTaskStore`. Si su
  familia se oculta o el proyecto se archiva, se selecciona el primero visible.
- No hay historial ni enlaces profundos a una vista o proyecto (ver PD-06).
