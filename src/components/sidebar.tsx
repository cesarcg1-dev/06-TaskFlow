"use client"

import { useEffect, useRef, useState, type DragEvent, type PointerEvent } from "react"
import {
  Archive,
  ChevronDown,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react"
import { FAMILY_COLORS, useTaskStore } from "@/store/task-store"
import type { Family, Project } from "@/lib/types"
import { cn } from "@/lib/utils"
import DateMenu from "@/components/date-menu"

const WIDTH_KEY = "tf-sidebar-width"
const MIN_WIDTH_REM = 10
const MAX_WIDTH_REM = 28

export default function Sidebar() {
  const {
    families,
    projects,
    activeProjectId,
    selectProject,
    addFamily,
    renameFamily,
    setFamilyColor,
    deleteFamily,
    toggleFamilyHidden,
    reorderFamily,
    addProject,
    renameProject,
    updateProject,
    moveProjectToFamily,
    toggleProjectArchived,
    deleteProject,
    exportData,
    exportFamily,
    importData,
  } = useTaskStore()

  const [name, setName] = useState("")
  const [familyName, setFamilyName] = useState("")
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null)
  const [editingProject, setEditingProject] = useState<{ id: string; name: string } | null>(null)
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const [showArchived, setShowArchived] = useState(false)
  const [drag, setDrag] = useState<{ kind: "family" | "project"; id: string } | null>(null)
  const [over, setOver] = useState<string | null>(null)
  // undefined = sin formulario; null = formulario en "Sin familia"; texto = id de familia.
  const [projectInputFor, setProjectInputFor] = useState<string | null | undefined>(undefined)
  const [newProjectName, setNewProjectName] = useState("")

  // Ancho de la barra, en rem. Se guarda en localStorage para que sobreviva a Ctrl+F5.
  const [widthRem, setWidthRem] = useState(16)
  const [resizing, setResizing] = useState(false)
  const asideRef = useRef<HTMLElement>(null)
  const widthRef = useRef(16)

  useEffect(() => {
    const saved = Number(localStorage.getItem(WIDTH_KEY))
    if (!Number.isFinite(saved) || saved <= 0) return
    const clamped = Math.min(MAX_WIDTH_REM, Math.max(MIN_WIDTH_REM, saved))
    widthRef.current = clamped
    setWidthRem(clamped)
  }, [])

  const startResize = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    setResizing(true)
    document.body.style.userSelect = "none"
    document.body.style.cursor = "col-resize"
  }

  const moveResize = (e: PointerEvent<HTMLDivElement>) => {
    if (!resizing) return
    const left = asideRef.current?.getBoundingClientRect().left ?? 0
    const remPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
    const next = Math.min(MAX_WIDTH_REM, Math.max(MIN_WIDTH_REM, (e.clientX - left) / remPx))
    widthRef.current = next
    setWidthRem(next)
  }

  const endResize = (e: PointerEvent<HTMLDivElement>) => {
    if (!resizing) return
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
    setResizing(false)
    document.body.style.userSelect = ""
    document.body.style.cursor = ""
    localStorage.setItem(WIDTH_KEY, String(widthRef.current))
  }

  const shown = (p: Project) => showArchived || !p.archived
  const familyProjects = (id: string) => projects.filter((p) => p.familyId === id && shown(p))
  const orphanProjects = projects.filter((p) => !p.familyId && shown(p))

  const openProjectInput = (familyId: string | null) => {
    setProjectInputFor(familyId)
    setNewProjectName("")
  }

  const commitRename = async () => {
    if (!editing) return
    const next = editing.name.trim()
    if (next) await renameFamily(editing.id, next)
    setEditing(null)
  }

  const commitProjectRename = async () => {
    if (!editingProject) return
    const next = editingProject.name.trim()
    if (next) await renameProject(editingProject.id, next)
    setEditingProject(null)
  }

  const startDrag = (e: DragEvent<HTMLElement>, kind: "family" | "project", id: string) => {
    setDrag({ kind, id })
    e.dataTransfer.effectAllowed = "move"
    e.dataTransfer.setData("text/plain", `${kind}:${id}`)
  }

  const endDrag = () => {
    setDrag(null)
    setOver(null)
  }

  const allowDrop = (e: DragEvent<HTMLElement>, key: string) => {
    e.preventDefault()
    setOver(key)
  }

  const dropOnFamily = async (e: DragEvent<HTMLElement>, familyId: string | null) => {
    e.preventDefault()
    const current = drag
    endDrag()
    if (!current) return
    if (current.kind === "project") {
      if (current.id !== familyId) await moveProjectToFamily(current.id, familyId)
    } else if (familyId !== null) {
      await reorderFamily(current.id, familyId)
    }
  }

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

  const iconButton =
    "rounded p-0.5 text-zinc-400 transition hover:bg-zinc-200 hover:text-zinc-700 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"

  const projectRow = (p: Project) => (
    <div
      key={p.id}
      draggable={editingProject?.id !== p.id}
      onDragStart={(e) => startDrag(e, "project", p.id)}
      onDragEnd={endDrag}
      className={cn(
        "group flex items-center rounded-md pr-1 text-sm transition",
        p.id === activeProjectId
          ? "bg-zinc-200/70 dark:bg-zinc-800"
          : "hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
      )}
    >
      {editingProject?.id === p.id ? (
        <input
          autoFocus
          value={editingProject.name}
          onChange={(e) => setEditingProject({ id: p.id, name: e.target.value })}
          onBlur={commitProjectRename}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.target as HTMLInputElement).blur()
            if (e.key === "Escape") setEditingProject(null)
          }}
          className="my-1 ml-5 min-w-0 flex-1 rounded border border-indigo-400 bg-transparent px-1 py-0.5 text-sm outline-none"
        />
      ) : (
        <button
          onClick={() => selectProject(p.id)}
          className="flex min-w-0 flex-1 items-center gap-2 py-1.5 pl-5 text-left"
        >
          <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: p.color }} />
          <span
            onDoubleClick={() => setEditingProject({ id: p.id, name: p.name })}
            title="Doble clic para renombrar"
            className={cn("min-w-0 truncate", p.archived && "text-zinc-400 line-through")}
          >
            {p.name}
          </span>
          {p.archived && <Archive className="h-3 w-3 shrink-0 text-zinc-400" />}
        </button>
      )}
      <button
        onClick={() => setEditingProject({ id: p.id, name: p.name })}
        title="Renombrar proyecto"
        className={cn(iconButton, "opacity-0 group-hover:opacity-100")}
      >
        <Pencil className="h-3.5 w-3.5" />
      </button>
      <DateMenu item={p} onSave={(patch) => updateProject(p.id, patch)} />
      <button
        onClick={() => toggleProjectArchived(p.id)}
        title={p.archived ? "Restaurar proyecto" : "Archivar proyecto"}
        className={cn(iconButton, "opacity-0 group-hover:opacity-100")}
      >
        {p.archived ? <RotateCcw className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
      </button>
      <button
        onClick={() => {
          if (confirm(`¿Borrar el proyecto «${p.name}» y todas sus tareas?`)) deleteProject(p.id)
        }}
        title="Borrar proyecto y sus tareas"
        className={cn(iconButton, "opacity-0 group-hover:opacity-100")}
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  )

  const newProjectForm = (familyId: string | null) => (
    <form
      onSubmit={async (e) => {
        e.preventDefault()
        const next = newProjectName.trim()
        if (next) {
          await addProject(next, familyId)
          setProjectInputFor(undefined)
          setNewProjectName("")
        }
      }}
      className="flex gap-1 py-1 pl-5"
    >
      <input
        autoFocus
        value={newProjectName}
        onChange={(e) => setNewProjectName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setProjectInputFor(undefined)
        }}
        placeholder="Nombre del proyecto"
        className="min-w-0 flex-1 rounded-md border border-zinc-200 bg-transparent px-2 py-1 text-sm outline-none focus:border-indigo-400 dark:border-zinc-700"
      />
      <button type="submit" title="Crear proyecto" className={iconButton}>
        <Plus className="h-4 w-4" />
      </button>
    </form>
  )

  const familyGroup = (f: Family) => {
    const key = `f-${f.id}`
    const isCollapsed = collapsed[f.id] ?? false
    const items = familyProjects(f.id)
    return (
      <section
        key={f.id}
        draggable
        onDragStart={(e) => startDrag(e, "family", f.id)}
        onDragEnd={endDrag}
        onDragOver={(e) => allowDrop(e, key)}
        onDragLeave={() => setOver(null)}
        onDrop={(e) => dropOnFamily(e, f.id)}
        className={cn("rounded-md", over === key && "ring-1 ring-indigo-400")}
      >
        <div className="group flex items-center gap-0.5 px-1 py-1 text-xs font-semibold">
          <button
            onClick={() => setCollapsed((s) => ({ ...s, [f.id]: !isCollapsed }))}
            title={isCollapsed ? "Mostrar proyectos de la familia" : "Ocultar proyectos de la familia"}
            className={iconButton}
          >
            {isCollapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
          <button
            onClick={() =>
              setFamilyColor(f.id, FAMILY_COLORS[(FAMILY_COLORS.indexOf(f.color) + 1) % FAMILY_COLORS.length])
            }
            title="Cambiar color de la familia"
            className={iconButton}
          >
            <span className="block h-2.5 w-2.5 rounded-full" style={{ background: f.color }} />
          </button>
          {editing?.id === f.id ? (
            <input
              autoFocus
              value={editing.name}
              onChange={(e) => setEditing({ id: f.id, name: e.target.value })}
              onBlur={commitRename}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitRename()
                if (e.key === "Escape") setEditing(null)
              }}
              className="min-w-0 flex-1 rounded border border-indigo-400 bg-transparent px-1 text-xs outline-none"
            />
          ) : (
            <span
              onDoubleClick={() => setEditing({ id: f.id, name: f.name })}
              title="Doble clic para renombrar"
              className={cn("min-w-0 flex-1 truncate", f.hidden && "text-zinc-400")}
            >
              {f.name}
            </span>
          )}
          <span className="text-[10px] font-normal text-zinc-400">{items.length}</span>
          <button
            onClick={() => setEditing({ id: f.id, name: f.name })}
            title="Renombrar familia"
            className={cn(iconButton, "opacity-0 group-hover:opacity-100")}
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => toggleFamilyHidden(f.id)}
            title={f.hidden ? "Mostrar familia en las vistas" : "Ocultar familia en las vistas"}
            className={iconButton}
          >
            {f.hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          </button>
          <button
            onClick={() => exportFamily(f.id)}
            title="Exportar solo esta familia"
            className={cn(iconButton, "opacity-0 group-hover:opacity-100")}
          >
            <Download className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => {
              if (confirm(`¿Borrar la familia «${f.name}»? Sus proyectos quedarán sin familia.`)) {
                deleteFamily(f.id)
              }
            }}
            title="Borrar familia"
            className={cn(iconButton, "opacity-0 group-hover:opacity-100")}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => openProjectInput(f.id)}
            title="Nuevo proyecto en esta familia"
            className={cn(iconButton, "opacity-0 group-hover:opacity-100")}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
        {!isCollapsed && !f.hidden && items.map(projectRow)}
        {!isCollapsed && !f.hidden && projectInputFor === f.id && newProjectForm(f.id)}
      </section>
    )
  }

  return (
    <aside
      ref={asideRef}
      style={{ width: `${widthRem}rem` }}
      className={cn(
        "relative flex shrink-0 flex-col border-r border-zinc-200 dark:border-zinc-800",
        resizing && "select-none"
      )}
    >
      <div
        role="separator"
        aria-label="Cambiar ancho de la barra lateral"
        aria-orientation="vertical"
        title="Arrastra para cambiar el ancho"
        onPointerDown={startResize}
        onPointerMove={moveResize}
        onPointerUp={endResize}
        onPointerCancel={endResize}
        className="absolute inset-y-0 right-0 z-20 w-2 translate-x-1/2 cursor-col-resize transition-colors hover:bg-indigo-400/50"
      />
      <div className="px-4 py-3 text-lg font-bold tracking-tight">TaskFlowDB</div>
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          const next = familyName.trim()
          if (next) {
            await addFamily(next)
            setFamilyName("")
          }
        }}
        className="flex gap-1 px-3 pb-2"
      >
        <input
          value={familyName}
          onChange={(e) => setFamilyName(e.target.value)}
          placeholder="Nueva familia"
          className="min-w-0 flex-1 rounded-md border border-zinc-200 bg-transparent px-2 py-1 text-sm outline-none focus:border-indigo-400 dark:border-zinc-700"
        />
        <button type="submit" title="Crear familia" className={iconButton}>
          <Plus className="h-4 w-4" />
        </button>
      </form>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2">
        {families.map(familyGroup)}
        <section
          onDragOver={(e) => allowDrop(e, "none")}
          onDragLeave={() => setOver(null)}
          onDrop={(e) => dropOnFamily(e, null)}
          className={cn("rounded-md", over === "none" && "ring-1 ring-indigo-400")}
        >
          <div className="group flex items-center gap-0.5 px-1 py-1 text-xs font-semibold text-zinc-500">
            <button
              onClick={() => setCollapsed((s) => ({ ...s, none: !s.none }))}
              title="Mostrar u ocultar proyectos sin familia"
              className={iconButton}
            >
              {collapsed.none ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
            <span className="min-w-0 flex-1 truncate">Sin familia</span>
            <span className="text-[10px] font-normal text-zinc-400">{orphanProjects.length}</span>
            <button
              onClick={() => openProjectInput(null)}
              title="Nuevo proyecto sin familia"
              className={cn(iconButton, "opacity-0 group-hover:opacity-100")}
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          {!collapsed.none && orphanProjects.map(projectRow)}
          {!collapsed.none && projectInputFor === null && newProjectForm(null)}
        </section>
      </nav>
      <div className="space-y-2 border-t border-zinc-200 p-2 dark:border-zinc-800">
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            const next = name.trim()
            if (next) {
              await addProject(next, null)
              setName("")
            }
          }}
          className="flex gap-1"
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nuevo proyecto"
            className="min-w-0 flex-1 rounded-md border border-zinc-200 bg-transparent px-2 py-1 text-sm outline-none focus:border-indigo-400 dark:border-zinc-700"
          />
          <button type="submit" title="Crear proyecto sin familia" className={iconButton}>
            <Plus className="h-4 w-4" />
          </button>
        </form>
        <button
          onClick={() => setShowArchived((s) => !s)}
          className="flex w-full items-center justify-center gap-1 rounded-md border border-zinc-200 py-1.5 text-xs hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          {showArchived ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          {showArchived ? "Ocultar archivados" : "Ver archivados"}
        </button>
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
