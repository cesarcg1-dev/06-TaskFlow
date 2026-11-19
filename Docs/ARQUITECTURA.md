# TaskFlow — Arquitectura

**Versión:** 0.1 · **Fecha:** 19 de noviembre de 2026 · **Estado:** describe el stack y los límites actuales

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
| Dexie | ^4.0.8 | Acceso a IndexedDB |
| date-fns | ^3.6.0 | Fechas |
| framer-motion | ^11.3.0 | Transiciones entre vistas |
| lucide-react | ^0.427.0 | Iconos |
| clsx / tailwind-merge / class-variance-authority | — | Utilidades de estilos tipo shadcn/ui |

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

## 3. Estructura del código

| Ruta | Contenido |
|---|---|
| `src/app/` | `layout.tsx`, `page.tsx` y estilos globales |
| `src/components/` | `app.tsx`, `sidebar.tsx`, `topbar.tsx` |
| `src/components/ui/` | Componentes reutilizables de interfaz |
| `src/components/views/` | Las cuatro vistas |
| `src/lib/` | `types.ts`, `db.ts`, `utils.ts` |
| `src/store/` | `task-store.ts` |

## 4. Privacidad y seguridad

- No hay servidor: los datos no salen del navegador salvo cuando se exporta
  manualmente un JSON.
- No hay autenticación ni permisos: cualquier persona con acceso al navegador
  ve los datos.
- No hay claves secretas en el proyecto.

## 5. Límites

- Los datos quedan en un solo navegador y dispositivo; borrar los datos del
  sitio borra la información (ver PD-01).
- La jerarquía se limita a 10 niveles (`MAX_DEPTH = 9`).
- No hay sincronización ni resolución de conflictos entre copias.
- La importación reemplaza el contenido sin control de versiones (ver PD-05).

## 6. Costo

No hay servicios de pago en el código: no hay base de datos remota,
autenticación ni almacenamiento externo. El costo de hosting no está decidido
(ver PD-03).

## 7. Arranque local

Requiere Node.js 18.17 o superior.

```bash
npm install
npm run dev
```

Luego abrir `http://localhost:3000`. También están disponibles `npm run build`,
`npm run start` y `npm run lint`.
