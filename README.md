# TaskFlow

Organizador personal de proyectos con tareas y subtareas recursivas (hasta 10 niveles),
con vistas de Árbol, Kanban, Gantt y Calendario. 100% local: los datos viven en tu
navegador (IndexedDB vía Dexie). Sin backend, sin cuentas, sin Docker.

## Cómo correrlo

Requisito: Node.js 18.17 o superior.

```bash
npm install
npm run dev
```

Abre http://localhost:3000 en tu navegador.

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
  lib/            tipos, helpers y esquema de Dexie
  store/          estado global con Zustand (todas las vistas leen/escriben aquí)
```
