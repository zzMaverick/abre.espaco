import { addDays, format, parseISO as dfParseISO, startOfDay, startOfWeek } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export const WEEKDAY_LONG = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado',
]

export const WEEKDAY_TITLE = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
]

export const WEEKDAY_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

/** Converte "08:30" em minutos desde a meia-noite. */
export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

/** Converte minutos desde a meia-noite em "08:30". */
export function toTime(minutes: number): string {
  const total = ((minutes % 1440) + 1440) % 1440
  const h = Math.floor(total / 60)
  const m = total % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

/** "08:00" -> "8h" · "18:30" -> "18h30" */
export function fmtTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number)
  return m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`
}

/** "08:00", "12:00" -> "8h às 12h" */
export function fmtRange(start: string, end: string): string {
  return `${fmtTime(start)} às ${fmtTime(end)}`
}

/** "09:00" + 90 -> "10:30" */
export function addMinutes(hhmm: string, minutes: number): string {
  return toTime(toMinutes(hhmm) + minutes)
}

/** 2 -> "2h" · 1.5 -> "1h30" */
export function fmtDuration(hours: number): string {
  const whole = Math.floor(hours)
  const mins = Math.round((hours - whole) * 60)
  if (!mins) return `${whole}h`
  return whole ? `${whole}h${String(mins).padStart(2, '0')}` : `${mins}min`
}

/** Rótulo curto de duração a partir de minutos. */
export function fmtMinutesAsHours(minutes: number): string {
  return fmtDuration(minutes / 60)
}

/** Data local no formato ISO yyyy-MM-dd (sem fuso). */
export function dateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`
}

export function parseISO(iso: string): Date {
  return dfParseISO(iso)
}

export function addDaysIso(iso: string, days: number): string {
  return dateKey(addDays(dfParseISO(iso), days))
}

export function weekdayOf(iso: string): number {
  return dfParseISO(iso).getDay()
}

/** "sábado, 5 de dezembro de 2026" */
export function fmtLongDate(iso: string): string {
  return format(dfParseISO(iso), "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })
}

/** "sáb, 5 de dez" */
export function fmtMediumDate(iso: string): string {
  return format(dfParseISO(iso), "EEE, d 'de' MMM", { locale: ptBR })
}

/** "5 de dezembro" */
export function fmtDayMonth(iso: string): string {
  return format(dfParseISO(iso), "d 'de' MMMM", { locale: ptBR })
}

/** 6, "08:00", "12:00" -> "Sábado, das 8h às 12h" */
export function fmtWeekdayRange(weekday: number, start: string, end: string): string {
  return `${WEEKDAY_TITLE[weekday]}, das ${fmtTime(start)} às ${fmtTime(end)}`
}

/** Próximo sábado (usa hoje se hoje já for sábado). */
export function nextSaturday(from: Date = new Date()): string {
  const base = startOfDay(from)
  const delta = (6 - base.getDay() + 7) % 7
  return dateKey(addDays(base, delta))
}

/** Segunda a domingo da semana que contém a data. */
export function weekDays(iso: string): string[] {
  const monday = startOfWeek(dfParseISO(iso), { weekStartsOn: 1 })
  return Array.from({ length: 7 }, (_, i) => dateKey(addDays(monday, i)))
}

export function fmtWeekRangeLabel(iso: string): string {
  const days = weekDays(iso)
  const first = parseISO(days[0])
  const last = parseISO(days[6])
  return `${format(first, 'd MMM', { locale: ptBR })} – ${format(last, 'd MMM yyyy', {
    locale: ptBR,
  })}`
}

/** 4 -> "4h" · 0 -> "0h" */
export function formatHours(hours: number): string {
  return fmtDuration(hours)
}

/** Formata preço em reais. */
export function brl(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
