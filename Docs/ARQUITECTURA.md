# TaskFlowDB — Arquitectura

**Versión:** 0.2 · **Fecha:** 19 de noviembre de 2026 · **Estado:** describe el stack actual y el backend acordado, pendiente de implementar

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
| Dexie | ^4.0.8 | Acceso a IndexedDB (estado actual; se migrará a PocketBase) |
| date-fns | ^3.6.0 | Fechas |
| framer-motion | ^11.3.0 | Transiciones entre vistas |
| lucide-react | ^0.427.0 | Iconos |
| clsx / tailwind-merge / class-variance-authority | — | Utilidades de estilos tipo shadcn/ui |

PocketBase todavía no figura en `package.json`: A-12 lo acordó como backend y
M-015 registra su integración, que sigue pendiente.

## 2. Flujo de datos

```
Navegador
  └─ Componentes React (App, Sidebar, TopBar, 4 vistas)
       └─ useTaskStore (Zustand)
            └─ db (Dexie)
                 └─ IndexedDB del navegador
```

Los componentes no consultan IndexedDB directamente: pasan por el store. El
store expone `init`, `refresh`, `addProject`, `selectProject`, `addTask`,
`updateTask`, `deleteTask`, `toggleCollapsed`, `moveTask`, `exportData` e
`importData`.

Flujo acordado, pendiente de implementar (A-12 / M-015):

```
Navegador
  └─ Componentes React (App, Sidebar, TopBar, 4 vistas)
       └─ useTaskStore (Zustand)
            └─ cliente PocketBase (API HTTP)
                 └─ SQLite en PocketBase
```

La interfaz y el store se mantienen; cambia la capa de datos y se agrega
autenticación. Dónde correrá PocketBase no está decidido (M-011).

## 3. Estructura del código

| Ruta | Contenido |
|---|---|
| `src/app/` | `layout.tsx`, `page.tsx` y estilos globales |
| `src/components/` | `app.tsx`, `sidebar.tsx`, `topbar.tsx` |
| `src/components/ui/` | Componentes reutilizables de interfaz |
| `src/components/views/` | Las cuatro vistas |
| `src/lib/` | `types.ts`, `db.ts` (hoy Dexie; se sustituirá), `utils.ts` |
| `src/store/` | `task-store.ts` |

## 4. Privacidad y seguridad

- Hoy no hay servidor: los datos no salen del navegador salvo cuando se exporta
  manualmente un JSON. Con A-12 pasarán a PocketBase; el manejo de secretos de
  esa instancia queda fuera de este repositorio.
- Hoy no hay autenticación ni permisos: cualquier persona con acceso al
  navegador ve los datos. La migración incorporará las cuentas de PocketBase.
- No hay claves secretas en el proyecto.

## 5. Límites

- Hoy los datos quedan en un solo navegador y dispositivo; borrar los datos del
  sitio borra la información (ver PD-01 / M-009). A-12 cambiará este límite.
- La jerarquía se limita a 10 niveles (`MAX_DEPTH = 9`).
- No hay sincronización ni resolución de conflictos entre copias.
- La importación reemplaza el contenido sin control de versiones (ver PD-05).

## 6. Costo

Hoy no hay servicios de pago en el código: no hay base de datos remota,
autenticación ni almacenamiento externo. Con PocketBase habrá una instancia que
mantener y un lugar donde alojarla; el costo de hosting no está decidido
(ver PD-03 / M-011).

## 7. Arranque local

Requiere Node.js 18.17 o superior.

```bash
npm install
npm run dev
```

Luego abrir `http://localhost:3000`. También están disponibles `npm run build`,
`npm run start` y `npm run lint`.

Cuando se integre PocketBase hará falta, además, una instancia accesible. Su
ubicación está pendiente (M-011).
