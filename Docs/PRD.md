# TaskFlow — PRD (Documento de requisitos del producto)

**Versión:** 0.1 · **Fecha:** 19 de noviembre de 2026 · **Estado:** borrador inicial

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
y por fecha. Las herramientas que dependen de un servidor o de una cuenta
agregan fricción para un uso personal.

Esta sección es una hipótesis: no hay entrevistas ni estudios registrados en
el repositorio.

## 2. Propuesta de valor

Una herramienta local, sin cuenta ni conexión obligatoria, que mantiene las
tareas en el propio navegador y permite ver el mismo conjunto de datos desde
cuatro perspectivas.

## 3. Usuario

| Usuario | Qué busca |
|---|---|
| Una persona organizando sus propios proyectos | Capturar tareas y subtareas rápido, y consultarlas en la vista que le convenga |

No hay roles ni múltiples usuarios en la versión actual.

## 4. Objetivos

- Permitir tareas y subtareas recursivas hasta 10 niveles.
- Mantener cada proyecto separado dentro de la misma app.
- Ofrecer vistas Árbol, Kanban, Gantt y Calendario sobre los mismos datos.
- Conservar los datos en el dispositivo, sin backend.
- Permitir un respaldo manual en JSON.

## 5. Alcance actual

Lo que ya existe en el código: proyectos, tareas con jerarquía, estados,
fechas de inicio y vencimiento, orden entre hermanos, cuatro vistas, exportar
e importar JSON y modo oscuro.

## 6. Fuera de alcance

No está implementado, y no hay acuerdo para agregarlo: cuentas, acceso desde
varios dispositivos, sincronización en la nube, colaboración entre personas,
notificaciones, adjuntos, pagos ni app móvil nativa.

## 7. Métricas de éxito (propuesta)

- Número de proyectos y tareas creadas.
- Uso de las cuatro vistas.
- Frecuencia de exportaciones de respaldo.

Las metas numéricas están pendientes (PD-04 en `DECISIONES.md`).

## 8. Riesgos identificados

- **Pérdida de datos:** al borrar los datos del sitio en el navegador se pierde
  la información si no se exportó antes (ver PD-01).
- **Sin sincronización:** los datos quedan en un solo navegador/dispositivo.
- **Límite de profundidad:** una rama puede alcanzar los 10 niveles y ya no
  admite más subtareas; la app lo impide en `addTask` y en las tres zonas de
  `moveTask`.
- **Importación:** reemplaza todos los datos; una copia con formato distinto
  puede dejar la app en un estado inesperado (ver PD-05).
