import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Task } from "./types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Hijos directos de un nodo, ordenados. */
export function getChildren(tasks: Task[], parentId: string | null, projectId: string): Task[] {
  return tasks
    .filter((t) => t.projectId === projectId && t.parentId === parentId)
    .sort((a, b) => a.order - b.order)
}

/** Todos los ids del subárbol (incluye la raíz). */
export function getSubtreeIds(tasks: Task[], rootId: string): string[] {
  const result: string[] = []
  const stack = [rootId]
  while (stack.length) {
    const id = stack.pop()!
    result.push(id)
    for (const t of tasks) if (t.parentId === id) stack.push(t.id)
  }
  return result
}

/** Niveles adicionales bajo el nodo (0 = sin hijos). Sirve para validar el límite de 6. */
export function subtreeHeight(tasks: Task[], rootId: string): number {
  const children = tasks.filter((t) => t.parentId === rootId)
  if (children.length === 0) return 0
  return 1 + Math.max(...children.map((c) => subtreeHeight(tasks, c.id)))
}

/** ¿Visible en el árbol? (ningún ancestro colapsado). */
export function isVisible(tasks: Task[], t: Task): boolean {
  let cur: Task | undefined = t.parentId ? tasks.find((x) => x.id === t.parentId) : undefined
  while (cur) {
    if (cur.collapsed) return false
    cur = cur.parentId ? tasks.find((x) => x.id === cur!.parentId) : undefined
  }
  return true
}

/** Lista plana del árbol respetando nodos colapsados (para Gantt). */
export function flattenVisible(tasks: Task[], projectId: string): Task[] {
  const result: Task[] = []
  const walk = (parentId: string | null) => {
    for (const t of getChildren(tasks, parentId, projectId)) {
      result.push(t)
      if (!t.collapsed) walk(t.id)
    }
  }
  walk(null)
  return result
}

/** Progreso del subárbol contando solo hojas: { done, total }. */
export function subtreeStats(tasks: Task[], rootId: string): { done: number; total: number } {
  const ids = getSubtreeIds(tasks, rootId)
  const nodes = tasks.filter((t) => ids.includes(t.id))
  const leaves = nodes.filter((n) => !nodes.some((c) => c.parentId === n.id))
  return { done: leaves.filter((l) => l.status === "done").length, total: leaves.length }
}
