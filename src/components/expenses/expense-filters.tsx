"use client"

import { useState } from "react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { Badge } from "@/components/ui/badge"
import {
  Filter,
  Plus,
  CalendarIcon,
  Search,
  RotateCcw,
  Tag,
} from "lucide-react"
import { useCategories } from "@/hooks/use-categories"

interface ExpenseFiltersProps {
  filters: {
    fechaInicio?: string
    fechaFin?: string
    categoria?: string
    montoMin?: string
    montoMax?: string
    search?: string
  }
  onFiltersChange: (filters: ExpenseFiltersProps["filters"]) => void
  onAddNew: () => void
  totalResults: number
}

export function ExpenseFilters({
  filters,
  onFiltersChange,
  onAddNew,
  totalResults,
}: ExpenseFiltersProps) {
  const [showFilters, setShowFilters] = useState(false)
  const { data: categoriesData } = useCategories("EXPENSE")
  const categories = categoriesData?.data.expenseCategories || []

  const activeFiltersCount = Object.values(filters).filter(Boolean).length

  const updateFilter = (key: string, value: string | undefined) => {
    onFiltersChange({
      ...filters,
      [key]: value || undefined,
    })
  }

  const clearFilters = () => {
    onFiltersChange({})
  }

  return (
    <div className="space-y-4">
      {/* Top row */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        {/* Search and Add */}
        <div className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar gastos..."
              value={filters.search || ""}
              onChange={(e) => updateFilter("search", e.target.value)}
              className="pl-9"
            />
          </div>
          <Button onClick={onAddNew}>
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Gasto
          </Button>
        </div>

        {/* Filter toggle */}
        <div className="flex gap-2 items-center">
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="relative"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filtros
            {activeFiltersCount > 0 && (
              <Badge
                variant="secondary"
                className="ml-2 h-5 w-5 p-0 flex items-center justify-center text-xs"
              >
                {activeFiltersCount}
              </Badge>
            )}
          </Button>
          {activeFiltersCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="text-muted-foreground"
            >
              <RotateCcw className="h-4 w-4 mr-1" />
              Limpiar
            </Button>
          )}
        </div>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 p-4 bg-muted/50 rounded-lg">
          {/* Start Date */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Fecha Inicio</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {filters.fechaInicio
                    ? format(new Date(filters.fechaInicio), "dd MMM yyyy", { locale: es })
                    : "Seleccionar"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={filters.fechaInicio ? new Date(filters.fechaInicio) : undefined}
                  onSelect={(date) =>
                    updateFilter("fechaInicio", date?.toISOString().split("T")[0])
                  }
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* End Date */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Fecha Fin</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {filters.fechaFin
                    ? format(new Date(filters.fechaFin), "dd MMM yyyy", { locale: es })
                    : "Seleccionar"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={filters.fechaFin ? new Date(filters.fechaFin) : undefined}
                  onSelect={(date) =>
                    updateFilter("fechaFin", date?.toISOString().split("T")[0])
                  }
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Categoría</label>
            <Select
              value={filters.categoria || ""}
              onValueChange={(value) => updateFilter("categoria", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Todas las categorías" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Todas</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                      {category.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Min Amount */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Monto Mínimo</label>
            <Input
              type="number"
              placeholder="0"
              value={filters.montoMin || ""}
              onChange={(e) => updateFilter("montoMin", e.target.value)}
            />
          </div>

          {/* Max Amount */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Monto Máximo</label>
            <Input
              type="number"
              placeholder="∞"
              value={filters.montoMax || ""}
              onChange={(e) => updateFilter("montoMax", e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Results count */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Badge variant="outline">{totalResults}</Badge>
        <span>{totalResults === 1 ? "gasto encontrado" : "gastos encontrados"}</span>
      </div>
    </div>
  )
}
