# TaskFlowDB — PRD (Documento de requisitos del producto)

**Versión:** 0.3 · **Fecha:** 19 de noviembre de 2026 · **Estado:** borrador inicial; PocketBase implementado en datos, cuentas pendientes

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

Hoy: una herramienta sin cuenta de usuario que mantiene las tareas en
PocketBase y permite ver el mismo conjunto de datos desde cuatro perspectivas
en cualquier navegador que alcance el servidor.

Meta acordada: conservar esas cuatro vistas con cuentas de usuario de
PocketBase para que TaskFlowDB pueda publicarse como web app. La capa de datos
ya está migrada (M-015); las cuentas siguen pendientes (A-12 y M-010).

## 3. Usuario

| Usuario | Qué busca |
|---|---|
| Una persona organizando sus propios proyectos | Capturar tareas y subtareas rápido, y consultarlas en la vista que le convenga |

No hay cuentas ni autenticación: la migración a PocketBase cubrió los datos, no
el ingreso (decisión de César en M-015). Las cuentas de usuario siguen
pendientes y ligadas a M-010.

## 4. Objetivos

- Permitir tareas y subtareas recursivas hasta 10 niveles.
- Mantener cada proyecto separado dentro de la misma app.
- Ofrecer vistas Árbol, Kanban, Gantt y Calendario sobre los mismos datos.
- Conservar los datos: en PocketBase.
- Permitir un respaldo manual en JSON mientras no haya cuentas (A-06).

## 5. Alcance actual

Lo que ya existe en el código: proyectos, tareas con jerarquía, estados,
fechas de inicio y vencimiento, orden entre hermanos, cuatro vistas, exportar
e importar JSON y modo oscuro. Todo ello sobre PocketBase por la API HTTP.

Pendiente de la migración acordada: las cuentas de usuario (A-12, M-010) y
decidir dónde se alojará el servidor (M-011).

## 6. Fuera de alcance

No está implementado hoy: acceso con cuentas, permisos por usuario,
colaboración entre personas, notificaciones, adjuntos, pagos ni app móvil
nativa. Publicar la app tampoco: falta decidir el alojamiento (M-011).

Las cuentas de usuario y el acceso desde varios dispositivos cambiaron de
categoría: A-12 los acordó como parte de la migración a PocketBase. Los datos ya
están migrados, pero las cuentas siguen sin estar en el código.

## 7. Métricas de éxito (propuesta)

- Número de proyectos y tareas creadas.
- Uso de las cuatro vistas.
- Frecuencia de exportaciones de respaldo (mientras no haya cuentas).

Las metas numéricas están pendientes (PD-04 en `DECISIONES.md`).

## 8. Riesgos identificados

- **Pérdida de datos:** borrar `pb_data` sin respaldo pierde la información
  (ver PD-01 / M-009). El respaldo JSON sigue siendo el único mecanismo manual.
- **Sin permisos:** las reglas de las colecciones están abiertas mientras no
  haya login; quien alcance la API puede leer, crear, editar y borrar.
- **Alojamiento pendiente:** para usar la app fuera de la máquina local falta
  decidir dónde corre PocketBase (M-011). M-015 ya migró los datos.
- **Límite de profundidad:** una rama puede alcanzar los 10 niveles y ya no
  admite más subtareas; la app lo impide en `addTask` y en las tres zonas de
  `moveTask`.
- **Importación:** reemplaza todos los datos; una copia con formato distinto
  puede dejar la app en un estado inesperado (ver PD-05).
