# TaskFlowDB — PRD (Documento de requisitos del producto)

**Versión:** 0.2 · **Fecha:** 19 de noviembre de 2026 · **Estado:** borrador inicial; PocketBase acordado como backend, pendiente de implementar

Explica el **porqué**. Las reglas de funcionamiento están en
`ESPECIFICACION_FUNCIONAL.md`.

## Índice

- [1. Problema (hipótesis por validar)](#1-problema-hipótesis-por-validar)
- [2. Propuesta de valor](#2-propuesta-de-valor)
- [3. Usuario](#3-usuario)
- [4. Objetivos](#4-objetivos)
- [5. Alcance actual](#5-alcance-actual)
- [6. Fuera de alcance](#6-fuera-de-alcance)
- [7. Métricas de éxito (propuesta)](#7-métricas-de-éxito-propuesta)
- [8. Riesgos identificados](#8-riesgos-identificados)

## 1. Problema (hipótesis por validar)

Quien organiza proyectos personales necesita desglosar tareas en varios niveles
y verlas de distintas maneras: como árbol, como flujo de trabajo, en el tiempo
y por fecha. Para proyectos largos, depender de un solo navegador deja los
datos atados a un dispositivo; por eso se acordó PocketBase como backend
(A-12 en `DECISIONES.md`) para poder publicar TaskFlowDB como web app.

Esta sección es una hipótesis: no hay entrevistas ni estudios registrados en
el repositorio. La decisión de backend es un acuerdo, no un resultado validado.

## 2. Propuesta de valor

Hoy: una herramienta local, sin cuenta ni conexión obligatoria, que mantiene
las tareas en el propio navegador y permite ver el mismo conjunto de datos
desde cuatro perspectivas.

Meta acordada: conservar esas cuatro vistas sobre datos guardados en PocketBase,
con cuentas de usuario, para que TaskFlowDB pueda usarse como web app. Aún no
está implementada (A-12 y M-015).

## 3. Usuario

| Usuario | Qué busca |
|---|---|
| Una persona organizando sus propios proyectos | Capturar tareas y subtareas rápido, y consultarlas en la vista que le convenga |

No hay roles ni múltiples usuarios en la versión actual. Con la migración a
PocketBase (A-12) se usarán sus cuentas de usuario; el alcance de esas cuentas
no está definido todavía.

## 4. Objetivos

- Permitir tareas y subtareas recursivas hasta 10 niveles.
- Mantener cada proyecto separado dentro de la misma app.
- Ofrecer vistas Árbol, Kanban, Gantt y Calendario sobre los mismos datos.
- Conservar los datos: hoy en el dispositivo; con A-12, en PocketBase.
- Permitir un respaldo manual en JSON mientras no se implemente A-12.

## 5. Alcance actual

Lo que ya existe en el código: proyectos, tareas con jerarquía, estados,
fechas de inicio y vencimiento, orden entre hermanos, cuatro vistas, exportar
e importar JSON y modo oscuro. Todo ello sobre IndexedDB vía Dexie, sin backend.

Acordado, todavía no implementado: guardar los datos en PocketBase, acceder por
API y usar sus cuentas de usuario (A-12), con la migración registrada como
M-015 en `MEJORAS.md`.

## 6. Fuera de alcance

No está implementado hoy: acceso desde varios dispositivos, sincronización en
la nube, colaboración entre personas, notificaciones, adjuntos, pagos ni app
móvil nativa.

Las cuentas de usuario y el acceso desde varios dispositivos cambiaron de
categoría: A-12 los acordó como parte de la migración a PocketBase (M-015),
aunque siguen sin estar en el código.

## 7. Métricas de éxito (propuesta)

- Número de proyectos y tareas creadas.
- Uso de las cuatro vistas.
- Frecuencia de exportaciones de respaldo (mientras no se implemente PocketBase).

Las metas numéricas están pendientes (PD-04 en `DECISIONES.md`).

## 8. Riesgos identificados

- **Pérdida de datos:** hoy, al borrar los datos del sitio en el navegador se
  pierde la información si no se exportó antes (ver PD-01 / M-009). Al migrar a
  PocketBase el riesgo cambia de lugar: habrá que respaldar la base del servidor.
- **Sin sincronización:** hoy los datos quedan en un solo navegador/dispositivo;
  A-12 busca resolverlo con PocketBase.
- **Migración pendiente:** pasar de Dexie a PocketBase requiere mover los datos
  y decidir dónde se aloja el servidor (M-015 y M-011).
- **Límite de profundidad:** una rama puede alcanzar los 10 niveles y ya no
  admite más subtareas; la app lo impide en `addTask` y en las tres zonas de
  `moveTask`.
- **Importación:** reemplaza todos los datos; una copia con formato distinto
  puede dejar la app en un estado inesperado (ver PD-05).
