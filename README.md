# TaskFlowDB

Organizador personal de proyectos con tareas y subtareas recursivas (hasta 10 niveles),
con vistas de Árbol, Kanban, Gantt y Calendario.

**Estado actual:** esta copia todavía guarda los datos en el navegador (IndexedDB
vía Dexie), sin cuentas de usuario.

**Backend acordado:** PocketBase (A-12 en `Docs/DECISIONES.md`), pendiente de
implementar (M-015 en `Docs/MEJORAS.md`). Con él, TaskFlowDB podrá publicarse
como web app y usar cuentas de usuario.

## Cómo correrlo

Requisito: Node.js 18.17 o superior.

```bash
npm install
npm run dev
```

Abre http://localhost:3000 en tu navegador.

Cuando se integre PocketBase hará falta, además, una instancia accesible. Dónde
se alojará está pendiente (M-011 en `Docs/MEJORAS.md`).

## Uso rápido

- **Vista Árbol**: arrastra una tarea sobre otra para anidarla (zona media = dentro,
  bordes superior/inferior = antes/después). Doble clic para renombrar.
  El chevron expande/colapsa; el botón + añade subtarea.
- **Kanban**: arrastra tarjetas entre columnas para cambiar el estado.
- **Gantt**: barras por fecha; la línea roja es hoy. Se genera automáticamente
  con las fechas de inicio/vencimiento de las tareas.
- **Calendario**: muestra las tareas por fecha de vencimiento.
- **Exportar / Importar** en la barra lateral: respaldo JSON de todos tus datos.
- Modo oscuro con el botón de la luna en la barra superior.

## Estructura

```
src/
  app/            layout, página principal y estilos globales
  components/     sidebar, topbar y las 4 vistas
  components/ui/  componentes estilo shadcn/ui (button, card, badge, progress)
  lib/            tipos, helpers y acceso a datos (hoy Dexie; se migrará a PocketBase)
  store/          estado global con Zustand (todas las vistas leen/escriben aquí)
```
