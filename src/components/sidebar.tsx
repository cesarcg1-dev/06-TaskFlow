"use client"

import { useState } from "react"
import { Download, Plus, Upload } from "lucide-react"
import { useTaskStore } from "@/store/task-store"
import { cn } from "@/lib/utils"

export default function Sidebar() {
  const { projects, activeProjectId, selectProject, addProject, exportData, importData } =
    useTaskStore()
  const [name, setName] = useState("")

  const onImport = (file: File) => {
    const reader = new FileReader()
    reader.onload = async () => {
      try {
        await importData(String(reader.result))
      } catch {
        alert("El archivo no es un respaldo válido de TaskFlowDB.")
      }
    }
    reader.readAsText(file)
  }

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-zinc-200 dark:border-zinc-800">
      <div className="px-4 py-3 text-lg font-bold tracking-tight">TaskFlowDB</div>
      <div className="px-3 text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
        Proyectos
      </div>
      <nav className="mt-1 flex-1 space-y-0.5 overflow-y-auto px-2">
        {projects.map((p) => (
          <button
            key={p.id}
            onClick={() => selectProject(p.id)}
            className={cn(
              "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition",
              p.id === activeProjectId
                ? "bg-zinc-200/70 dark:bg-zinc-800"
                : "hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
            )}
          >
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: p.color }} />
            <span className="truncate">{p.name}</span>
          </button>
        ))}
      </nav>
      <div className="space-y-2 border-t border-zinc-200 p-2 dark:border-zinc-800">
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            const n = name.trim()
            if (n) {
              await addProject(n)
              setName("")
            }
          }}
          className="flex gap-1"
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nuevo proyecto"
            className="w-full rounded-md border border-zinc-200 bg-transparent px-2 py-1 text-sm outline-none focus:border-indigo-400 dark:border-zinc-700"
          />
          <button
            type="submit"
            title="Crear proyecto"
            className="rounded-md border border-zinc-200 p-1.5 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            <Plus className="h-4 w-4" />
          </button>
        </form>
        <div className="flex gap-1">
          <button
            onClick={exportData}
            title="Descargar respaldo JSON"
            className="flex flex-1 items-center justify-center gap-1 rounded-md border border-zinc-200 py-1.5 text-xs hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            <Download className="h-3.5 w-3.5" /> Exportar
          </button>
          <label
            title="Restaurar desde respaldo JSON"
            className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-md border border-zinc-200 py-1.5 text-xs hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            <Upload className="h-3.5 w-3.5" /> Importar
            <input
              type="file"
              accept=".json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) onImport(f)
                e.target.value = ""
              }}
            />
          </label>
        </div>
      </div>
    </aside>
  )
}
