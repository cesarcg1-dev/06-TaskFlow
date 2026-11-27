# TaskFlowDB — Arquitectura

**Versión:** 0.3 · **Fecha:** 19 de noviembre de 2026 · **Estado:** describe el stack actual con PocketBase como backend de datos; sin login

## Índice

- [1. Stack](#1-stack)
- [2. Flujo de datos](#2-flujo-de-datos)
- [3. Estructura del código](#3-estructura-del-código)
- [4. Privacidad y seguridad](#4-privacidad-y-seguridad)
- [5. Límites](#5-límites)
- [6. Costo](#6-costo)
- [7. Arranque local](#7-arranque-local)

## 1. Stack

Tomado de `package.json`:

| Componente | Versión declarada | Uso |
|---|---|---|
| Next.js | 14.2.5 | Aplicación React |
| React | ^18.3.1 | Interfaz |
| TypeScript | ^5.5.4 | Tipado |
| Tailwind CSS | ^3.4.10 | Estilos |
| Zustand | ^4.5.4 | Estado global |
| pocketbase (SDK) | ^0.29.0 | Cliente HTTP de PocketBase |
| PocketBase | 0.42.3 | Servidor y base SQLite (fuera del repo) |
| date-fns | ^3.6.0 | Fechas |
| framer-motion | ^11.3.0 | Transiciones entre vistas |
| lucide-react | ^0.427.0 | Iconos |
| clsx / tailwind-merge / class-variance-authority | — | Utilidades de estilos tipo shadcn/ui |

Dexie quedó desinstalado y `src/lib/db.ts` se eliminó. El esquema de las
colecciones vive en `pb_migrations/`.

## 2. Flujo de datos

```
Navegador
  └─ Componentes React (App, Sidebar, TopBar, 4 vistas)
       └─ useTaskStore (Zustand)
            └─ repo (src/lib/pocketbase.ts)
                 └─ SDK pocketbase por HTTP
                      └─ PocketBase → SQLite en pb_data
```

Los componentes no consultan PocketBase directamente: pasan por el store. El
store expone `init`, `refresh`, `addProject`, `selectProject`, `addTask`,
`updateTask`, `deleteTask`, `toggleCollapsed`, `moveTask`, `exportData` e
`importData`.

PocketBase genera los ids de los registros. `repo` convierte los valores del
servidor al tipo del cliente: un `parentId`, `startDate` o `dueDate` vacío se lee
como `null`; `order` y `depth` se envían como número aunque sean 0.

La dirección del servidor se toma de `NEXT_PUBLIC_POCKETBASE_URL` en
`.env.local`, que apunta a `http://127.0.0.1:8091`; el valor por defecto en el
código es ese mismo puerto. Así, mi-notion-local puede seguir usando 8090 sin
que las dos apps compartan servidor. Si la conexión falla, `App` muestra un
aviso en lugar de «Cargando…».

El inicio de sesión no está implementado. Dónde correrá PocketBase en producción
tampoco está decidido (M-011).

## 3. Estructura del código

| Ruta | Contenido |
|---|---|
| `src/app/` | `layout.tsx`, `page.tsx` y estilos globales |
| `src/components/` | `app.tsx`, `sidebar.tsx`, `topbar.tsx` |
| `src/components/ui/` | Componentes reutilizables de interfaz |
| `src/components/views/` | Las cuatro vistas |
| `src/lib/` | `types.ts`, `pocketbase.ts` (cliente y repositorio), `utils.ts` |
| `src/store/` | `task-store.ts` |
| `pb_migrations/` | Esquema versionado de las colecciones de PocketBase |

## 4. Privacidad y seguridad

- Los datos salen del navegador y se guardan en la base SQLite de PocketBase.
  El ejecutable (`pocketbase.exe`) y los datos (`pb_data/`) están en la carpeta
  de la app y excluidos de Git.
- No hay autenticación. Las cinco reglas de las colecciones (`listRule`,
  `viewRule`, `createRule`, `updateRule` y `deleteRule`) están en `""`, es decir,
  abiertas a quien pueda alcanzar la API. Es temporal: deben cerrarse al
  implementar el inicio de sesión.
- El respaldo JSON sigue disponible (A-06) mientras no haya cuentas.
- No hay claves secretas en el proyecto; `.env.local` solo guarda la URL y está
  ignorado por Git.

## 5. Límites

- Los datos ya no dependen de un solo navegador, pero sí de una sola instancia
  de PocketBase: borrar `pb_data` sin respaldo pierde la información.
- La jerarquía se limita a 10 niveles (`MAX_DEPTH = 9`).
- No hay sincronización ni resolución de conflictos entre instancias.
- La importación reemplaza el contenido remoto sin control de versiones
  (ver PD-05).

## 6. Costo

Hoy no hay servicios de pago en el código. Hace falta mantener una instancia de
PocketBase y decidir dónde alojarla; ese costo sigue sin decidirse
(ver PD-03 / M-011).

## 7. Arranque local

Requiere Node.js 18.17 o superior y PocketBase 0.42.3.

Primero, en una terminal:

```bash
& '.\pocketbase.exe' serve --http=127.0.0.1:8091 --dir '.\pb_data' --migrationsDir='.\pb_migrations'
```

Al iniciar se aplica `pb_migrations/1795046400_init_collections.js`, que crea
`projects` y `tasks` si no existen. Después, en otra terminal:

```bash
npm install
npm run dev
```

Luego abrir `http://localhost:3001` (`npm run dev -- -p 3001`) para no chocar
con mi-notion-local, que usa el puerto 3000. También están disponibles
`npm run build`, `npm run start` y `npm run lint`. El puerto 8091 ya está en
`.env.local`; para otra dirección, definir `NEXT_PUBLIC_POCKETBASE_URL` en ese
archivo.
