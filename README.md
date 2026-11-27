# TaskFlowDB

Organizador personal de proyectos con tareas y subtareas recursivas (hasta 10 niveles),
con vistas de Árbol, Kanban, Gantt y Calendario.

**Estado actual:** los datos se guardan en PocketBase (A-12 en
`Docs/DECISIONES.md`) desde la mejora M-015. Todavía no hay cuentas de usuario:
el inicio de sesión quedó fuera de este paso.

## Cómo correrlo

Requisito: Node.js 18.17 o superior.

```bash
npm install
npm run dev
```

Antes de abrir la app, enciende PocketBase en otra terminal, desde la carpeta
`TaskFlowDB app/`. El ejecutable y sus datos están en esa carpeta, excluidos de
Git:

```bash
& '.\pocketbase.exe' serve --http=127.0.0.1:8091 --dir '.\pb_data' --migrationsDir='.\pb_migrations'
```

Luego abre http://localhost:3001 (`npm run dev -- -p 3001`) para no chocar con
mi-notion-local, que usa el puerto 3000. La dirección del servidor se lee de
`.env.local` (`NEXT_PUBLIC_POCKETBASE_URL`), que apunta a 8091; ese archivo está
ignorado por Git.
Si PocketBase no responde, la app muestra un aviso en vez de quedarse en
«Cargando…». Dónde se alojará en producción sigue pendiente (M-011).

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
  lib/            tipos, helpers y cliente/repositorio de PocketBase
  store/          estado global con Zustand (todas las vistas leen/escriben aquí)
```

Fuera de `src/`, `pb_migrations/` guarda el esquema versionado de PocketBase.
