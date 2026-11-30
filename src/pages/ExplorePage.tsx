import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  CalendarDays,
  Heart,
  LayoutGrid,
  Map as MapIcon,
  RotateCcw,
  Search,
  SearchX,
  SlidersHorizontal,
} from 'lucide-react'
import type { AccessResource, SpaceType } from '@/lib/types'
import { searchSpaces } from '@/lib/availability'
import { ACCESS_RESOURCE_OPTIONS, SPACE_CATEGORY_LABELS, SPACE_TYPE_ORDER } from '@/data/spaces'
import {
  DURATION_LABELS,
  DURATION_OPTIONS,
  TIME_OPTIONS,
  defaultFilters,
  filtersToQuery,
} from '@/lib/filters'
import { dateKey, fmtMediumDate, fmtTime, formatHours, parseISO } from '@/lib/time'
import { useApp } from '@/store/store'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Calendar } from '@/components/ui/calendar'
import { Checkbox } from '@/components/ui/checkbox'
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { NeighborhoodMap } from '@/components/NeighborhoodMap'
import { SpaceCard } from '@/components/SpaceCard'
import { SpaceTypeIcon } from '@/components/SpaceIllustration'
import { cn } from '@/lib/utils'

const CATEGORIES: { key: string; label: string; type: SpaceType | null }[] = [
  { key: 'todos', label: 'Todos', type: null },
  ...SPACE_TYPE_ORDER.map((type) => ({
    key: type,
    label: SPACE_CATEGORY_LABELS[type],
    type,
  })),
]

export function ExplorePage() {
  const {
    filters,
    setFilters,
    resetFilters,
    spaces,
    bookings,
    dateBlocks,
    favorites,
    selectedSpaceId,
    selectSpace,
  } = useApp()
  const [searchParams] = useSearchParams()
  const onlyFavorites = searchParams.get('favoritos') === '1'

  const [view, setView] = useState<'catalogo' | 'mapa'>('catalogo')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [calendarOpen, setCalendarOpen] = useState(false)

  const allResults = useMemo(
    () => searchSpaces(spaces, bookings, filters, dateBlocks),
    [spaces, bookings, filters, dateBlocks],
  )
  const results = onlyFavorites
    ? allResults.filter((result) => favorites.includes(result.space.id))
    : allResults

  const queryString = filtersToQuery(filters)
  const availableCount = results.filter((result) => result.free).length

  const base = useMemo(() => defaultFilters(), [])
  const activeFilterCount =
    (filters.types.length ? 1 : 0) + (filters.resources.length ? 1 : 0) + (filters.onlyFree ? 1 : 0)
  const hasFilters =
    activeFilterCount > 0 ||
    filters.query.trim() !== '' ||
    filters.people !== base.people ||
    filters.durationHours !== base.durationHours ||
    filters.start !== base.start ||
    filters.sort !== base.sort

  const isCategoryActive = (type: SpaceType | null) =>
    type === null ? filters.types.length === 0 : filters.types.length === 1 && filters.types[0] === type

  const toggleResource = (resource: AccessResource) => {
    const resources = filters.resources.includes(resource)
      ? filters.resources.filter((item) => item !== resource)
      : [...filters.resources, resource]
    setFilters({ resources })
  }

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5">
      {/* Barra de busca compacta, sobre superfície branca quase de largura total. */}
      <section className="w-full min-w-0 rounded-2xl border border-border bg-card p-2 shadow-sm">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <div className="relative w-full min-w-0 md:min-w-[240px] md:flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <Input
              id="busca-vitrine"
              aria-label="Buscar por bairro, espaço ou atividade"
              value={filters.query}
              placeholder="Buscar por bairro, espaço ou atividade"
              className="h-11 w-full min-w-0 border-0 bg-transparent pl-10 text-base shadow-none focus-visible:ring-0"
              onChange={(event) => setFilters({ query: event.target.value })}
            />
          </div>

          <span className="hidden h-8 w-px bg-border md:block" aria-hidden="true" />

          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger asChild>
              <Button variant="ghost" className="h-11 shrink-0 gap-2 font-semibold text-ink-soft">
                <CalendarDays className="size-4 text-ink-muted" aria-hidden="true" />
                {fmtMediumDate(filters.date)}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={parseISO(filters.date)}
                onSelect={(day) => {
                  if (!day) return
                  setFilters({ date: dateKey(day) })
                  setCalendarOpen(false)
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          <span className="hidden h-8 w-px bg-border md:block" aria-hidden="true" />

          <Select
            value={filters.sort}
            onValueChange={(value) => setFilters({ sort: value === 'preco' ? 'preco' : 'relevancia' })}
          >
            <SelectTrigger
              aria-label="Ordenação"
              className="h-11 w-[150px] shrink-0 border-0 bg-transparent font-semibold text-ink-soft shadow-none focus:ring-0"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="relevancia">Relevância</SelectItem>
              <SelectItem value="preco">Menor preço</SelectItem>
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="outline"
            className="h-11 shrink-0"
            onClick={() => setFiltersOpen(true)}
          >
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            Filtros
            {activeFilterCount > 0 && (
              <span className="ml-1 rounded-full bg-primary px-1.5 text-xs text-primary-foreground">
                {activeFilterCount}
              </span>
            )}
          </Button>

          <Button
            type="button"
            variant={view === 'mapa' ? 'default' : 'outline'}
            className="h-11 shrink-0"
            aria-pressed={view === 'mapa'}
            onClick={() => setView((current) => (current === 'mapa' ? 'catalogo' : 'mapa'))}
          >
            <MapIcon className="size-4" aria-hidden="true" />
            Mapa
          </Button>
        </div>
      </section>

      {/* Faixa horizontal de categorias. */}
      <nav aria-label="Categorias de ambiente" className="w-full min-w-0">
        <ul className="flex min-w-0 gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CATEGORIES.map((category) => {
            const active = isCategoryActive(category.type)
            return (
              <li key={category.key} className="shrink-0">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilters({ types: category.type ? [category.type] : [] })}
                  className={cn(
                    'flex w-[84px] flex-col items-center gap-1.5 rounded-2xl border px-2 py-3 text-xs font-semibold transition-colors',
                    active
                      ? 'border-transparent bg-lilac text-ink'
                      : 'border-transparent text-ink-nav hover:bg-muted',
                  )}
                >
                  {category.type ? (
                    <SpaceTypeIcon type={category.type} className="size-5" />
                  ) : (
                    <LayoutGrid className="size-5" aria-hidden="true" />
                  )}
                  <span className="text-center leading-tight">{category.label}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      {onlyFavorites && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-lilac/40 px-4 py-3">
          <Heart className="size-4 fill-rose-500 text-rose-500" aria-hidden="true" />
          <p className="text-sm font-semibold text-ink">
            Mostrando apenas os espaços que você salvou
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-ink-soft">
          <strong className="font-semibold text-ink">{results.length}</strong>{' '}
          {results.length === 1 ? 'ambiente encontrado' : 'ambientes encontrados'} ·{' '}
          <strong className="font-semibold text-ink">{availableCount}</strong> livres em{' '}
          {fmtMediumDate(filters.date)}, das {fmtTime(filters.start)} às{' '}
          {fmtTime(TIME_OPTIONS.includes(filters.start)
            ? toEndTime(filters.start, filters.durationHours)
            : filters.start)}{' '}
          · {filters.people} pessoas
        </p>
        {hasFilters && (
          <Button type="button" size="sm" variant="ghost" onClick={resetFilters}>
            <RotateCcw className="size-4" aria-hidden="true" />
            Limpar filtros
          </Button>
        )}
      </div>

      {results.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <SearchX className="size-8 text-ink-muted" aria-hidden="true" />
            <p className="font-semibold text-ink">
              {onlyFavorites
                ? 'Você ainda não salvou nenhum espaço'
                : 'Nenhum ambiente corresponde à busca'}
            </p>
            <p className="max-w-md text-sm text-ink-soft">
              {onlyFavorites
                ? 'Toque no coração de um anúncio para guardá-lo aqui.'
                : 'Tente outra data, um horário diferente, menos pessoas ou remova alguns filtros.'}
            </p>
            {!onlyFavorites && (
              <Button variant="outline" onClick={resetFilters}>
                Limpar filtros
              </Button>
            )}
          </CardContent>
        </Card>
      ) : view === 'catalogo' ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {results.map((result, index) => (
            <SpaceCard
              key={result.space.id}
              result={result}
              index={index}
              queryString={queryString}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="pt-5">
            <h2 className="mb-1 text-lg font-bold text-ink">Rota comunitária sugerida</h2>
            <p className="mb-3 text-sm text-ink-soft">
              O mapa destaca o percurso e os pontos de referência entre os locais do piloto.
              Selecione uma parada ou um espaço para ver mais detalhes.
            </p>
            <NeighborhoodMap
              results={results}
              selectedId={selectedSpaceId}
              onSelect={(id) => selectSpace(id === selectedSpaceId ? null : id)}
            />
          </CardContent>
        </Card>
      )}

      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Filtros</SheetTitle>
            <SheetDescription>
              Ajuste data, horário, grupo, tipo de ambiente e acessibilidade.
            </SheetDescription>
          </SheetHeader>

          <div className="mt-5 grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="filtro-data">Quando?</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    id="filtro-data"
                    type="button"
                    variant="outline"
                    className="justify-start font-normal"
                  >
                    <CalendarDays className="size-4 text-ink-muted" aria-hidden="true" />
                    {fmtMediumDate(filters.date)}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={parseISO(filters.date)}
                    onSelect={(day) => day && setFilters({ date: dateKey(day) })}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="filtro-inicio">Hora inicial</Label>
                <Select value={filters.start} onValueChange={(value) => setFilters({ start: value })}>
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
                  onValueChange={(value) => setFilters({ durationHours: Number(value) })}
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
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="filtro-pessoas">Número de pessoas</Label>
              <Input
                id="filtro-pessoas"
                type="number"
                min={1}
                max={500}
                inputMode="numeric"
                value={filters.people}
                onChange={(event) =>
                  setFilters({
                    people: Math.max(1, Math.min(500, Number(event.target.value) || 1)),
                  })
                }
              />
            </div>

            <Separator />

            <fieldset className="grid gap-2">
              <legend className="text-sm font-semibold text-ink">Tipo de ambiente</legend>
              <div className="flex flex-wrap gap-2">
                {SPACE_TYPE_ORDER.map((type) => {
                  const active = filters.types.includes(type)
                  return (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setFilters({
                          types: active
                            ? filters.types.filter((item) => item !== type)
                            : [...filters.types, type],
                        })
                      }
                      className={cn(
                        'rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors',
                        active
                          ? 'border-transparent bg-lilac text-ink'
                          : 'border-border bg-card text-ink-soft hover:bg-secondary',
                      )}
                    >
                      {SPACE_CATEGORY_LABELS[type]}
                    </button>
                  )
                })}
              </div>
            </fieldset>

            <fieldset className="grid gap-2">
              <legend className="text-sm font-semibold text-ink">Acessibilidade</legend>
              <div className="grid gap-2">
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
                onCheckedChange={(checked) => setFilters({ onlyFree: checked === true })}
              />
              <Label htmlFor="filtro-gratuito" className="font-normal text-ink-soft">
                Mostrar apenas cessões gratuitas
              </Label>
            </div>
          </div>

          <SheetFooter className="mt-6">
            <Button type="button" variant="ghost" onClick={resetFilters}>
              <RotateCcw className="size-4" aria-hidden="true" />
              Limpar
            </Button>
            <Button type="button" onClick={() => setFiltersOpen(false)}>
              Ver {results.length} {results.length === 1 ? 'resultado' : 'resultados'}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}

function toEndTime(start: string, durationHours: number): string {
  const [h, m] = start.split(':').map(Number)
  const total = (h || 0) * 60 + (m || 0) + durationHours * 60
  const hh = Math.floor((total % 1440) / 60)
  const mm = total % 60
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
}
