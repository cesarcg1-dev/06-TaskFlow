"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { ChevronDown } from "lucide-react"
import { formatCreatedAt, parseDisplayDate, toDisplayDate } from "@/lib/dates"

export interface DatePatch {
  startDate: string | null
  dueDate: string | null
  completedAt: string | null
}

interface DateMenuProps {
  item: {
    createdAt: number
    startDate: string | null
    dueDate: string | null
    completedAt: string | null
  }
  onSave: (patch: DatePatch) => void | Promise<void>
}

export default function DateMenu({ item, onSave }: DateMenuProps) {
  const [open, setOpen] = useState(false)
  const [values, setValues] = useState({ start: "", estimated: "", real: "" })
  const [error, setError] = useState("")
  const [pos, setPos] = useState({ top: 0, left: 0 })
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    setValues({
      start: toDisplayDate(item.startDate),
      estimated: toDisplayDate(item.dueDate),
      real: toDisplayDate(item.completedAt),
    })
    setError("")
    const rect = buttonRef.current?.getBoundingClientRect()
    if (rect) {
      setPos({
        top: rect.bottom + 4,
        left: Math.max(4, Math.min(rect.left, window.innerWidth - 248)),
      })
    }
  }, [open, item.startDate, item.dueDate, item.completedAt])

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node
      if (buttonRef.current?.contains(target) || menuRef.current?.contains(target)) return
      setOpen(false)
    }
    document.addEventListener("mousedown", onDown)
    return () => document.removeEventListener("mousedown", onDown)
  }, [open])

  const save = async () => {
    const start = parseDisplayDate(values.start)
    const estimated = parseDisplayDate(values.estimated)
    const real = parseDisplayDate(values.real)
    if (!start.ok || !estimated.ok || !real.ok) {
      setError("Usa el formato dd/mm/aa")
      return
    }
    await onSave({ startDate: start.value, dueDate: estimated.value, completedAt: real.value })
    setOpen(false)
  }

  const editable = (key: keyof typeof values, label: string) => (
    <label className="block">
      <span className="text-[10px] uppercase tracking-wide text-zinc-400">{label}</span>
      <div className="flex items-center gap-1">
        <input
          value={values[key]}
          onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
          placeholder="dd/mm/aa"
          className="min-w-0 flex-1 rounded border border-zinc-200 bg-white px-1.5 py-1 text-xs outline-none focus:border-indigo-400 dark:border-zinc-700 dark:bg-zinc-900"
        />
        <button
          type="button"
          onClick={() => setValues((v) => ({ ...v, [key]: "" }))}
          title="Limpiar fecha"
          className="rounded px-1 text-sm leading-none text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700"
        >
          ×
        </button>
      </div>
    </label>
  )

  return (
    <div onClick={(e) => e.stopPropagation()} onDragStart={(e) => e.stopPropagation()}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        title="Ver y editar fechas"
        className="rounded p-0.5 text-zinc-400 transition hover:bg-zinc-200 hover:text-zinc-700 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
      >
        <ChevronDown className="h-3.5 w-3.5" />
      </button>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            style={{ top: pos.top, left: pos.left }}
            className="fixed z-[100] w-60 space-y-2 rounded-lg border border-zinc-200 bg-white p-2 shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
          >
            <div className="text-xs font-semibold">Fechas</div>
            <label className="block">
              <span className="text-[10px] uppercase tracking-wide text-zinc-400">Registro</span>
              <input
                readOnly
                value={formatCreatedAt(item.createdAt)}
                className="w-full rounded border border-zinc-200 bg-zinc-50 px-1.5 py-1 text-xs text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800"
              />
            </label>
            {editable("start", "Inicio")}
            {editable("estimated", "Estimada de finalización")}
            {editable("real", "Real de término")}
            {error && <p className="text-[10px] text-red-500">{error}</p>}
            <div className="flex gap-1">
              <button
                type="button"
                onClick={save}
                className="flex-1 rounded bg-indigo-600 py-1 text-xs text-white hover:bg-indigo-500"
              >
                Guardar
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded border border-zinc-200 px-2 text-xs dark:border-zinc-700"
              >
                Cerrar
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  )
}
