# TaskFlowDB — Especificación funcional

**Versión:** 0.4 · **Fecha:** 20 de noviembre de 2026 · **Estado:** describe el comportamiento actual del código

## Índice

- [1. Proyectos](#1-proyectos)
- [2. Tareas](#2-tareas)
- [3. Jerarquía y límite de 10 niveles](#3-jerarquía-y-límite-de-10-niveles)
- [4. Arrastrar y soltar](#4-arrastrar-y-soltar)
- [5. Vistas](#5-vistas)
- [6. Respaldo: exportar e importar](#6-respaldo-exportar-e-importar)
- [7. Modo oscuro](#7-modo-oscuro)
- [8. Primer arranque](#8-primer-arranque)
- [9. Familias de proyectos](#9-familias-de-proyectos)
- [10. Fechas](#10-fechas)
- [11. Ancho de la barra lateral](#11-ancho-de-la-barra-lateral)

## 1. Proyectos

- Se pueden crear proyectos y elegir cuál está activo.
- Cada proyecto tiene `id`, `name`, `color`, `familyId`, `archived`, `startDate`,
  `dueDate`, `completedAt` y `createdAt`.
- El color se asigna de una lista de seis colores según cuántos proyectos existan.
- Las tareas pertenecen a un proyecto; las vistas muestran solo el proyecto activo.
- Un proyecto pertenece a una sola familia o al grupo fijo «Sin familia».
  Archivarlo lo oculta sin borrar sus tareas.
- El chevron de fechas de cada fila de proyecto abre el mismo menú que el de las
  tareas, con registro, inicio, estimada y real.
- El nombre del proyecto se renombra con doble clic en el nombre o con el botón
  de lápiz. Enter guarda, Escape cancela y la pérdida de foco guarda. Mientras
  se edita, la fila no se puede arrastrar.

## 2. Tareas

| Campo | Regla |
|---|---|
| `id` | Identificador único generado por PocketBase |
| `projectId` | Proyecto al que pertenece |
| `parentId` | `null` si es raíz; si no, el `id` de la tarea padre |
| `title` | Texto; por defecto «Nueva tarea» al crear desde el botón + |
| `status` | `todo`, `in-progress` o `done` |
| `startDate` | `yyyy-MM-dd` o `null` |
| `dueDate` | `yyyy-MM-dd` o `null`, fecha estimada de finalización |
| `completedAt` | `yyyy-MM-dd` o `null`, fecha real de término |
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

En la barra lateral, arrastrar una familia sobre otra cambia su orden, y
arrastrar un proyecto sobre una familia lo mueve a esa familia. Soltar un
proyecto sobre «Sin familia» lo deja sin familia.

## 5. Vistas

| Vista | Qué muestra |
|---|---|
| Árbol | Tareas anidadas con chevron para expandir/colapsar, botón + para subtarea y arrastrar para reordenar |
| Kanban | Columnas por estado (`todo`, `in-progress`, `done`) con tarjetas arrastrables |
| Gantt | Barras por fecha de inicio y fin de las tareas visibles; una línea roja marca hoy. El fin prioriza la fecha real de término, luego la estimada, luego el inicio; si faltan todas, se usa `createdAt` |
| Calendario | Tareas agrupadas por fecha estimada (`dueDate`); solo consulta, no crea tareas al hacer clic en un día |

Las cuatro vistas leen y escriben el mismo estado. Cambiar de vista no cambia
los datos. Solo se ven los proyectos activos: los archivados y los de familias
ocultas quedan fuera de las cuatro vistas.

## 6. Respaldo: exportar e importar

- Exportar descarga `taskflowdb-backup-AAAA-MM-DD.json` con:

```json
{
  "app": "taskflowdb",
  "version": 3,
  "exportedAt": "2026-11-20T00:00:00.000Z",
  "families": [],
  "projects": [],
  "tasks": []
}
```

- El botón de descarga de cada familia genera
  `taskflowdb-familia-<nombre>-AAAA-MM-DD.json` con el mismo formato, pero
  solo esa familia, sus proyectos y las tareas de esos proyectos.
- Importar exige que `projects` y `tasks` sean arreglos; si no, lanza
  «Formato inválido» y `Sidebar` muestra el aviso «El archivo no es un respaldo
  válido de TaskFlowDB.». Acepta respaldos versión 1 sin `families` y versiones
  1 y 2 sin fechas de inicio, estimada ni real.
- La importación **reemplaza** todas las familias, proyectos y tareas.

## 7. Modo oscuro

- El botón de la luna alterna el tema.
- La elección se guarda en `localStorage` con la clave `tf-dark`.

## 8. Primer arranque

Si no hay proyectos guardados, la app crea uno llamado **Personal**, sin
familia, con tareas de ejemplo, entre ellas una rama que llega al sexto nivel,
dentro del límite de diez.

## 9. Familias de proyectos

- Se crean con el campo «Nueva familia» y su botón +. El color sale de la
  paleta de seis colores; un clic en el punto de color lo cambia.
- Doble clic en el nombre, o el botón de lápiz, permite renombrar. Enter guarda
  y Escape cancela.
- El chevron abre o cierra la lista en la barra lateral; no afecta a las vistas.
- El botón de ojo oculta o muestra **todos** los proyectos de la familia en la
  barra lateral, el Árbol, Kanban, Gantt y Calendario. El estado se guarda en
  PocketBase, así que persiste al recargar con Ctrl+F5. «Sin familia» no se
  puede ocultar.
- Si el proyecto activo queda oculto, la app pasa al primero que sigue visible.
- Borrar una familia pide confirmación: la agrupación desaparece y sus
  proyectos quedan en «Sin familia» con sus tareas intactas.
- Cada familia tiene un botón + para crear un proyecto dentro de ella; «Sin
  familia» tiene el suyo. El formulario inferior también crea en «Sin familia».
- Archivar un proyecto lo oculta sin borrarlo; «Ver archivados» lo muestra para
  poder restaurarlo. Borrar un proyecto pide confirmación y elimina también sus
  tareas.
- Cada familia tiene un botón de descarga para exportar solo ella.

## 10. Fechas

- Proyectos y tareas tienen un chevron que abre un menú con cuatro fechas:
  **registro**, **inicio**, **estimada de finalización** y **real de término**.
  El menú aparece en la barra lateral y en las cuatro vistas; un clic fuera lo
  cierra.
- La interfaz muestra y pide las fechas en formato `dd/mm/aa` (también acepta
  `dd/mm/aaaa`). En PocketBase y en el JSON se guardan como `yyyy-MM-dd`.
- La fecha de registro se calcula desde `createdAt` y es de solo lectura.
- Inicio, estimada y real se editan; cada campo tiene un botón × para limpiarlo
  y dejarlo en `null`. No se valida que el inicio sea anterior a la estimada.
- Al marcar una tarea como hecha, si no tenía fecha real se llena con la fecha
  de hoy. Al desmarcarla, la fecha real se limpia.
- Gantt dibuja el fin de la barra con la fecha real si existe; si no, con la
  estimada; si no, con el inicio; y si no hay ninguna, con `createdAt`.
- Calendario sigue agrupando solo por la fecha estimada y no crea tareas al
  hacer clic en un día.

## 11. Ancho de la barra lateral

- La barra lateral mide 16 rem al empezar. Su borde derecho tiene un tirador
  que se arrastra con el ratón para cambiar el ancho.
- El ancho mínimo es 10 rem y el máximo 28 rem; el tirador no permite pasar de
  esos límites.
- Las vistas se ajustan al espacio restante al soltar el tirador.
- El ancho se guarda en `localStorage` con la clave `tf-sidebar-width` y se
  recupera al recargar con Ctrl+F5. No depende de PocketBase.
