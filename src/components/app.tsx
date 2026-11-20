"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import Sidebar from "@/components/sidebar"
import TopBar from "@/components/topbar"
import TreeView from "@/components/views/tree-view"
import KanbanView from "@/components/views/kanban-view"
import GanttView from "@/components/views/gantt-view"
import CalendarView from "@/components/views/calendar-view"
import { useTaskStore } from "@/store/task-store"

export type View = "tree" | "kanban" | "gantt" | "calendar"

export default function App() {
  const { init, loaded, error } = useTaskStore()
  const [view, setView] = useState<View>("tree")
  const [dark, setDark] = useState(false)

  useEffect(() => {
    init()
  }, [init])

  useEffect(() => {
    const saved = localStorage.getItem("tf-dark") === "1"
    setDark(saved)
    document.documentElement.classList.toggle("dark", saved)
  }, [])

  const toggleDark = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle("dark", next)
    localStorage.setItem("tf-dark", next ? "1" : "0")
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center px-6 text-center text-sm">
        <div>
          <p className="font-semibold text-red-500">{error}</p>
          <p className="mt-2 text-zinc-400">
            Enciende PocketBase y comprueba la dirección de `.env.local`.
          </p>
        </div>
      </div>
    )
  }

  if (!loaded) {
    return (
      <div className="flex h-screen items-center justify-center text-zinc-400">
        Cargando…
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar view={view} setView={setView} dark={dark} onToggleDark={toggleDark} />
        <main className="min-h-0 flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="h-full"
            >
              {view === "tree" && <TreeView />}
              {view === "kanban" && <KanbanView />}
              {view === "gantt" && <GanttView />}
              {view === "calendar" && <CalendarView />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
