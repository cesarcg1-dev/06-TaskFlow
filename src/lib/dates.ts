// Las fechas se guardan en PocketBase como yyyy-MM-dd. La interfaz muestra
// y pide dd/MM/aa, sin usar Date para evitar desplazamientos por zona horaria.

export function toDisplayDate(iso: string | null): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return ""
  const [year, month, day] = iso.split("-")
  return `${day}/${month}/${year.slice(2)}`
}

export function formatCreatedAt(createdAt: number): string {
  const d = new Date(createdAt)
  const year = String(d.getFullYear())
  const month = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${day}/${month}/${year.slice(2)}`
}

export function todayIso(): string {
  const d = new Date()
  const year = String(d.getFullYear())
  const month = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

type ParseResult = { ok: true; value: string | null } | { ok: false }

export function parseDisplayDate(text: string): ParseResult {
  const value = text.trim()
  if (!value) return { ok: true, value: null }
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/.exec(value)
  if (!match) return { ok: false }
  const day = Number(match[1])
  const month = Number(match[2])
  const year = match[3].length === 2 ? `20${match[3]}` : match[3]
  if (day < 1 || day > 31 || month < 1 || month > 12) return { ok: false }
  return {
    ok: true,
    value: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
  }
}
