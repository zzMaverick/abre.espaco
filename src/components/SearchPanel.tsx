import { useState } from 'react'
import {
  Calendar as CalendarIcon,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Users,
} from 'lucide-react'
import type { AccessResource, SearchFilters, SpaceType } from '@/lib/types'
import { ACCESS_RESOURCE_OPTIONS, SPACE_TYPE_OPTIONS } from '@/data/spaces'
import { DURATION_LABELS, DURATION_OPTIONS, TIME_OPTIONS } from '@/lib/filters'
import { dateKey, fmtTime, formatHours, parseISO } from '@/lib/time'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Calendar } from '@/components/ui/calendar'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function SearchPanel({
  filters,
  onChange,
  onReset,
  onSearch,
  resultCount,
  className,
}: {
  filters: SearchFilters
  onChange: (filters: SearchFilters) => void
  onReset: () => void
  onSearch: () => void
  resultCount: number
  className?: string
}) {
  const [calendarOpen, setCalendarOpen] = useState(false)

  const toggleType = (type: SpaceType) => {
    const types = filters.types.includes(type)
      ? filters.types.filter((item) => item !== type)
      : [...filters.types, type]
    onChange({ ...filters, types })
  }

  const toggleResource = (resource: AccessResource) => {
    const resources = filters.resources.includes(resource)
      ? filters.resources.filter((item) => item !== resource)
      : [...filters.resources, resource]
    onChange({ ...filters, resources })
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5 text-sky-link" aria-hidden="true" />
          Buscar espaço por data, horário e grupo
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            onSearch()
          }}
        >
          <div className="grid gap-1.5">
            <Label htmlFor="filtro-busca">Buscar por nome ou atividade</Label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <Input
                id="filtro-busca"
                value={filters.query}
                placeholder="Ex.: quadra, vôlei, auditório"
                className="pl-9"
                onChange={(event) => onChange({ ...filters, query: event.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="filtro-data">Data</Label>
              <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button
                    id="filtro-data"
                    type="button"
                    variant="outline"
                    className="justify-start font-normal"
                  >
                    <CalendarIcon className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                    {format(parseISO(filters.date), "EEEE, d 'de' MMMM", { locale: ptBR })}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={parseISO(filters.date)}
                    onSelect={(day) => {
                      if (!day) return
                      onChange({ ...filters, date: dateKey(day) })
                      setCalendarOpen(false)
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="filtro-inicio">Hora inicial</Label>
              <Select
                value={filters.start}
                onValueChange={(value) => onChange({ ...filters, start: value })}
              >
                <SelectTrigger id="filtro-inicio">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIME_OPTIONS.map((time) => (
                    <SelectItem key={time} value={time}>
                      {fmtTime(time)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="filtro-duracao">Duração</Label>
              <Select
                value={String(filters.durationHours)}
                onValueChange={(value) => onChange({ ...filters, durationHours: Number(value) })}
              >
                <SelectTrigger id="filtro-duracao">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DURATION_OPTIONS.map((hours) => (
                    <SelectItem key={hours} value={String(hours)}>
                      {DURATION_LABELS[hours] ?? formatHours(hours)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="filtro-pessoas">Número de pessoas</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="filtro-pessoas"
                  type="number"
                  min={1}
                  max={500}
                  inputMode="numeric"
                  value={filters.people}
                  onChange={(event) =>
                    onChange({
                      ...filters,
                      people: Math.max(1, Math.min(500, Number(event.target.value) || 1)),
                    })
                  }
                />
                <span className="inline-flex shrink-0 items-center gap-1 text-sm text-ink-soft">
                  <Users className="h-4 w-4" aria-hidden="true" />
                  pessoas
                </span>
              </div>
            </div>
          </div>

          <Separator />

          <fieldset className="grid gap-2">
            <legend className="mb-1 text-sm font-semibold text-ink">Tipo de ambiente</legend>
            <div className="flex flex-wrap gap-2">
              {SPACE_TYPE_OPTIONS.map((option) => {
                const active = filters.types.includes(option.value)
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleType(option.value)}
                    className={cn(
                      'rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors',
                      active
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-ink-soft hover:bg-secondary',
                    )}
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
          </fieldset>

          <fieldset className="grid gap-2">
            <legend className="mb-1 text-sm font-semibold text-ink">
              Recursos de acessibilidade
            </legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {ACCESS_RESOURCE_OPTIONS.map((option) => (
                <div key={option.value} className="flex items-center gap-2">
                  <Checkbox
                    id={`recurso-${option.value}`}
                    checked={filters.resources.includes(option.value)}
                    onCheckedChange={() => toggleResource(option.value)}
                  />
                  <Label htmlFor={`recurso-${option.value}`} className="font-normal text-ink-soft">
                    {option.label}
                  </Label>
                </div>
              ))}
            </div>
          </fieldset>

          <div className="flex items-center gap-2">
            <Checkbox
              id="filtro-gratuito"
              checked={filters.onlyFree}
              onCheckedChange={(checked) => onChange({ ...filters, onlyFree: checked === true })}
            />
            <Label htmlFor="filtro-gratuito" className="font-normal text-ink-soft">
              Mostrar apenas cessões gratuitas
            </Label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" className="flex-1 sm:flex-none">
              <Search className="h-4 w-4" aria-hidden="true" />
              Buscar horários
            </Button>
            <Button type="button" variant="ghost" onClick={onReset}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Limpar filtros
            </Button>
            <Badge variant="muted" className="ml-auto">
              {resultCount} {resultCount === 1 ? 'ambiente' : 'ambientes'}
            </Badge>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
