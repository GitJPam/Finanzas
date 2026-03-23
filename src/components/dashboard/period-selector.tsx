"use client";

import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, subWeeks, subMonths } from "date-fns";
import { es } from "date-fns/locale";

export type PeriodType = "week" | "month" | "quarter" | "year" | "custom";

export interface DateRange {
  from: Date;
  to: Date;
}

interface PeriodSelectorProps {
  period: PeriodType;
  dateRange: DateRange;
  selectedYear: number;
  onPeriodChange: (period: PeriodType) => void;
  onDateRangeChange: (range: DateRange) => void;
  onYearChange: (year: number) => void;
  availableYears: number[];
}

export function PeriodSelector({
  period,
  dateRange,
  selectedYear,
  onPeriodChange,
  onDateRangeChange,
  onYearChange,
  availableYears,
}: PeriodSelectorProps) {
  const handlePeriodChange = (value: PeriodType) => {
    onPeriodChange(value);
    const today = new Date();
    let from: Date;
    let to = today;

    switch (value) {
      case "week":
        from = startOfWeek(today, { weekStartsOn: 1 });
        to = endOfWeek(today, { weekStartsOn: 1 });
        break;
      case "month":
        from = startOfMonth(today);
        to = endOfMonth(today);
        break;
      case "quarter":
        from = subMonths(today, 3);
        break;
      case "year":
        from = startOfYear(new Date(selectedYear, 0, 1));
        to = endOfYear(new Date(selectedYear, 11, 31));
        break;
      case "custom":
        return;
      default:
        from = startOfMonth(today);
    }

    onDateRangeChange({ from, to });
  };

  const handleYearChange = (direction: "prev" | "next") => {
    const currentIndex = availableYears.indexOf(selectedYear);
    if (direction === "prev" && currentIndex < availableYears.length - 1) {
      onYearChange(availableYears[currentIndex + 1]);
    } else if (direction === "next" && currentIndex > 0) {
      onYearChange(availableYears[currentIndex - 1]);
    }
  };

  const formatDateRange = () => {
    if (period === "custom") {
      return `${format(dateRange.from, "d MMM", { locale: es })} - ${format(dateRange.to, "d MMM yyyy", { locale: es })}`;
    }

    const labels: Record<PeriodType, string> = {
      week: "Esta Semana",
      month: "Este Mes",
      quarter: "Último Trimestre",
      year: `Año ${selectedYear}`,
      custom: "Personalizado",
    };

    return labels[period];
  };

  const canGoPrev = availableYears.indexOf(selectedYear) < availableYears.length - 1;
  const canGoNext = availableYears.indexOf(selectedYear) > 0;

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Selector de Año */}
      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => handleYearChange("prev")}
          disabled={!canGoPrev}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Select
          value={selectedYear.toString()}
          onValueChange={(v) => onYearChange(parseInt(v))}
        >
          <SelectTrigger className="w-[100px] h-8">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {availableYears.map((year) => (
              <SelectItem key={year} value={year.toString()}>
                {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => handleYearChange("next")}
          disabled={!canGoNext}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Selector de Período */}
      <Select value={period} onValueChange={(v) => handlePeriodChange(v as PeriodType)}>
        <SelectTrigger className="w-[160px] h-8">
          <Calendar className="h-4 w-4 mr-2" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="week">Esta Semana</SelectItem>
          <SelectItem value="month">Este Mes</SelectItem>
          <SelectItem value="quarter">Último Trimestre</SelectItem>
          <SelectItem value="year">Todo el Año</SelectItem>
          <SelectItem value="custom">Personalizado</SelectItem>
        </SelectContent>
      </Select>

      {period === "custom" && (
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="h-8">
              <Calendar className="h-4 w-4 mr-2" />
              {formatDateRange()}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <CalendarComponent
              mode="range"
              defaultMonth={dateRange.from}
              selected={{ from: dateRange.from, to: dateRange.to }}
              onSelect={(range) => {
                if (range?.from && range?.to) {
                  onDateRangeChange({ from: range.from, to: range.to });
                }
              }}
              numberOfMonths={2}
              locale={es}
            />
          </PopoverContent>
        </Popover>
      )}

      {period !== "custom" && period !== "year" && (
        <span className="text-sm text-muted-foreground hidden sm:inline">
          {format(dateRange.from, "d MMM", { locale: es })} - {format(dateRange.to, "d MMM yyyy", { locale: es })}
        </span>
      )}
    </div>
  );
}

// Utility function to get date range based on period type
export function getDateRangeForPeriod(period: PeriodType, year: number): DateRange {
  const today = new Date();
  let from: Date;
  let to = today;

  switch (period) {
    case "week":
      from = startOfWeek(today, { weekStartsOn: 1 });
      to = endOfWeek(today, { weekStartsOn: 1 });
      break;
    case "month":
      from = startOfMonth(today);
      to = endOfMonth(today);
      break;
    case "quarter":
      from = subMonths(today, 3);
      break;
    case "year":
      from = startOfYear(new Date(year, 0, 1));
      to = endOfYear(new Date(year, 11, 31));
      break;
    default:
      from = startOfMonth(today);
  }

  return { from, to };
}
