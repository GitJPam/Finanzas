"use client";

import { useState } from "react";
import { FileDown, FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { toast } from "@/hooks/use-toast";
import { mockExpenses, mockIncomes, formatCurrency } from "@/lib/mock-data";
import { format, isWithinInterval, parseISO, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, subWeeks, subMonths, subYears, startOfDay, endOfDay } from "date-fns";
import { es } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";

type ExportFormat = "csv" | "json" | "pdf" | "excel";
type ReportType = "summary" | "expenses" | "incomes" | "full";
type PeriodType = "week" | "month" | "quarter" | "year" | "all" | "custom";

interface DateRange {
  from: Date;
  to: Date;
}

interface ExportDialogProps {
  trigger?: React.ReactNode;
}

// Get date range based on period type
function getDateRange(period: PeriodType): DateRange | null {
  const today = new Date();

  switch (period) {
    case "week":
      return {
        from: startOfWeek(today, { weekStartsOn: 1 }),
        to: endOfWeek(today, { weekStartsOn: 1 }),
      };
    case "month":
      return {
        from: startOfMonth(today),
        to: endOfMonth(today),
      };
    case "quarter":
      return {
        from: subMonths(today, 3),
        to: today,
      };
    case "year":
      return {
        from: startOfYear(today),
        to: endOfYear(today),
      };
    case "all":
      return null; // All data
    case "custom":
      return null; // Will be set by user
    default:
      return {
        from: startOfMonth(today),
        to: endOfMonth(today),
      };
  }
}

// Filter data by date range
function filterByDateRange<T extends { date: string }>(items: T[], range: DateRange | null): T[] {
  if (!range) return items; // Return all if no range

  return items.filter((item) => {
    const itemDate = parseISO(item.date);
    return isWithinInterval(itemDate, { start: startOfDay(range.from), end: endOfDay(range.to) });
  });
}

export function ExportDialog({ trigger }: ExportDialogProps) {
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState<ExportFormat>("excel");
  const [reportType, setReportType] = useState<ReportType>("full");
  const [period, setPeriod] = useState<PeriodType>("month");
  const [customDateRange, setCustomDateRange] = useState<DateRange>({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  });
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);

    try {
      // Get date range
      let dateRange = period === "custom" ? customDateRange : getDateRange(period);

      // Filter data by date range
      const filteredExpenses = filterByDateRange(mockExpenses, dateRange);
      const filteredIncomes = filterByDateRange(mockIncomes, dateRange);

      // Check if there's data to export
      if (filteredExpenses.length === 0 && filteredIncomes.length === 0 && reportType !== "summary") {
        toast({
          title: "Sin datos",
          description: "No hay datos para exportar en el período seleccionado.",
          variant: "destructive",
        });
        setIsExporting(false);
        return;
      }

      // Prepare data according to report type
      let data: unknown[] = [];
      let filename = "reporte";
      const periodLabel = dateRange
        ? `${format(dateRange.from, "yyyy-MM-dd")}_${format(dateRange.to, "yyyy-MM-dd")}`
        : "completo";

      switch (reportType) {
        case "expenses":
          data = filteredExpenses.map((e) => ({
            Fecha: e.date,
            Categoría: e.category,
            Descripción: e.description,
            Monto: e.amount,
            Moneda: e.currency,
          }));
          filename = `gastos_${periodLabel}`;
          break;
        case "incomes":
          data = filteredIncomes.map((i) => ({
            Fecha: i.date,
            Fuente: i.source,
            Monto: i.amount,
            Moneda: i.currency,
          }));
          filename = `ingresos_${periodLabel}`;
          break;
        case "summary":
          const totalExpenses = filteredExpenses.reduce((acc, e) => acc + e.amount, 0);
          const totalIncomes = filteredIncomes.reduce((acc, i) => acc + i.amount, 0);
          data = [
            { Concepto: "Período", Valor: dateRange ? `${format(dateRange.from, "d MMM yyyy", { locale: es })} - ${format(dateRange.to, "d MMM yyyy", { locale: es })}` : "Todo el historial" },
            { Concepto: "Total Ingresos", Valor: formatCurrency(totalIncomes) },
            { Concepto: "Total Gastos", Valor: formatCurrency(totalExpenses) },
            { Concepto: "Balance", Valor: formatCurrency(totalIncomes - totalExpenses) },
            { Concepto: "Tasa de Ahorro", Valor: totalIncomes > 0 ? `${(((totalIncomes - totalExpenses) / totalIncomes) * 100).toFixed(1)}%` : "0%" },
            { Concepto: "Transacciones", Valor: `${filteredExpenses.length + filteredIncomes.length} (${filteredExpenses.length} gastos, ${filteredIncomes.length} ingresos)` },
          ];
          filename = `resumen_${periodLabel}`;
          break;
        case "full":
          data = [
            { Tipo: "REPORTE FINANCIERO", Fecha: "", Categoría: "", Descripción: "", Monto: "" },
            { Tipo: "Período:", Fecha: dateRange ? `${format(dateRange.from, "d MMM yyyy", { locale: es })} - ${format(dateRange.to, "d MMM yyyy", { locale: es })}` : "Todo el historial", Categoría: "", Descripción: "", Monto: "" },
            { Tipo: "", Fecha: "", Categoría: "", Descripción: "", Monto: "" },
            { Tipo: "GASTOS", Fecha: "", Categoría: "", Descripción: "", Monto: "" },
            ...filteredExpenses.map((e) => ({
              Tipo: "Gasto",
              Fecha: e.date,
              Categoría: e.category,
              Descripción: e.description,
              Monto: formatCurrency(e.amount),
            })),
            { Tipo: "", Fecha: "", Categoría: "", Descripción: "", Monto: "" },
            { Tipo: "INGRESOS", Fecha: "", Categoría: "", Descripción: "", Monto: "" },
            ...filteredIncomes.map((i) => ({
              Tipo: "Ingreso",
              Fecha: i.date,
              Categoría: i.source,
              Descripción: "-",
              Monto: formatCurrency(i.amount),
            })),
            { Tipo: "", Fecha: "", Categoría: "", Descripción: "", Monto: "" },
            { Tipo: "RESUMEN", Fecha: "", Categoría: "", Descripción: "", Monto: "" },
            {
              Tipo: "Total",
              Fecha: "",
              Categoría: "",
              Descripción: `${filteredExpenses.length + filteredIncomes.length} transacciones`,
              Monto: `Balance: ${formatCurrency(filteredIncomes.reduce((a, i) => a + i.amount, 0) - filteredExpenses.reduce((a, e) => a + e.amount, 0))}`,
            },
          ];
          filename = `reporte_completo_${periodLabel}`;
          break;
      }

      // Export according to format
      if (format === "csv") {
        const csvContent = generateCSV(data);
        downloadFile(csvContent, `${filename}.csv`, "text/csv;charset=utf-8;");
      } else if (format === "json") {
        const jsonContent = JSON.stringify(data, null, 2);
        downloadFile(jsonContent, `${filename}.json`, "application/json");
      } else if (format === "excel") {
        // Generate Excel-compatible CSV with BOM for proper encoding
        const BOM = "\uFEFF";
        const csvContent = BOM + generateCSV(data);
        downloadFile(csvContent, `${filename}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=utf-8;");
      } else if (format === "pdf") {
        // Generate a proper PDF using print dialog
        const htmlContent = generatePrintableHTML(data, reportType, dateRange);
        const printWindow = window.open("", "_blank");
        if (printWindow) {
          printWindow.document.write(htmlContent);
          printWindow.document.close();
          printWindow.print();
        }
      }

      toast({
        title: "Exportación completada",
        description: `El archivo ${filename}.${format === "excel" ? "xlsx" : format} se ha generado con ${filteredExpenses.length + filteredIncomes.length} transacciones.`,
      });

      setOpen(false);
    } catch (error) {
      console.error("Export error:", error);
      toast({
        title: "Error",
        description: "No se pudo exportar el archivo.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const periodLabels: Record<PeriodType, string> = {
    week: "Esta Semana",
    month: "Este Mes",
    quarter: "Último Trimestre",
    year: "Este Año",
    all: "Todo el Historial",
    custom: "Personalizado",
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <FileDown className="mr-2 h-4 w-4" />
            Exportar
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Exportar Datos</DialogTitle>
          <DialogDescription>
            Selecciona el tipo de reporte, período y formato de exportación.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          {/* Tipo de reporte */}
          <div className="space-y-3">
            <Label>Tipo de Reporte</Label>
            <RadioGroup value={reportType} onValueChange={(v) => setReportType(v as ReportType)}>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="full" id="full" />
                  <Label htmlFor="full" className="font-normal cursor-pointer">
                    Reporte Completo
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="summary" id="summary" />
                  <Label htmlFor="summary" className="font-normal cursor-pointer">
                    Resumen
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="expenses" id="expenses" />
                  <Label htmlFor="expenses" className="font-normal cursor-pointer">
                    Solo Gastos
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="incomes" id="incomes" />
                  <Label htmlFor="incomes" className="font-normal cursor-pointer">
                    Solo Ingresos
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </div>

          {/* Período */}
          <div className="space-y-2">
            <Label>Período</Label>
            <div className="flex gap-2">
              <Select value={period} onValueChange={(v) => setPeriod(v as PeriodType)}>
                <SelectTrigger className="flex-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">Esta Semana</SelectItem>
                  <SelectItem value="month">Este Mes</SelectItem>
                  <SelectItem value="quarter">Último Trimestre</SelectItem>
                  <SelectItem value="year">Este Año</SelectItem>
                  <SelectItem value="all">Todo el Historial</SelectItem>
                  <SelectItem value="custom">Personalizado...</SelectItem>
                </SelectContent>
              </Select>

              {period === "custom" && (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" size="icon">
                      <CalendarIcon className="h-4 w-4" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="end">
                    <Calendar
                      mode="range"
                      defaultMonth={customDateRange.from}
                      selected={{ from: customDateRange.from, to: customDateRange.to }}
                      onSelect={(range) => {
                        if (range?.from && range?.to) {
                          setCustomDateRange({ from: range.from, to: range.to });
                        }
                      }}
                      numberOfMonths={2}
                      locale={es}
                    />
                  </PopoverContent>
                </Popover>
              )}
            </div>
            {period === "custom" && (
              <p className="text-xs text-muted-foreground">
                {format(customDateRange.from, "d MMM yyyy", { locale: es })} - {format(customDateRange.to, "d MMM yyyy", { locale: es })}
              </p>
            )}
          </div>

          {/* Formato */}
          <div className="space-y-2">
            <Label>Formato</Label>
            <Select value={format} onValueChange={(v) => setFormat(v as ExportFormat)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="excel">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="h-4 w-4 text-green-600" />
                    Excel (.xlsx)
                  </div>
                </SelectItem>
                <SelectItem value="csv">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-blue-600" />
                    CSV
                  </div>
                </SelectItem>
                <SelectItem value="json">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-yellow-600" />
                    JSON
                  </div>
                </SelectItem>
                <SelectItem value="pdf">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-red-600" />
                    PDF (Imprimir)
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={handleExport} disabled={isExporting}>
            {isExporting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Exportar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Helper functions
function generateCSV(data: unknown[]): string {
  if (!data || data.length === 0) return "";
  const firstItem = data[0] as Record<string, unknown>;
  if (!firstItem) return "";

  const headers = Object.keys(firstItem);
  const rows = data.map((item) =>
    headers.map((header) => {
      const value = (item as Record<string, unknown>)[header];
      if (value === null || value === undefined) return "";
      return typeof value === "string" ? `"${value.replace(/"/g, '""')}"` : String(value);
    }).join(",")
  );

  return [headers.join(","), ...rows].join("\n");
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function generatePrintableHTML(data: unknown[], reportType: string, dateRange: DateRange | null): string {
  const firstItem = data[0] as Record<string, unknown>;
  if (!firstItem) return "";

  const headers = Object.keys(firstItem);

  const tableRows = data
    .map((item) => {
      const row = item as Record<string, unknown>;
      return `<tr>${headers.map((h) => `<td style="border: 1px solid #ddd; padding: 8px;">${row[h] ?? ""}</td>`).join("")}</tr>`;
    })
    .join("");

  const title = {
    full: "Reporte Completo de Finanzas",
    summary: "Resumen Financiero",
    expenses: "Reporte de Gastos",
    incomes: "Reporte de Ingresos",
  }[reportType] || "Reporte";

  const periodText = dateRange
    ? `${format(dateRange.from, "d 'de' MMMM 'de' yyyy", { locale: es })} al ${format(dateRange.to, "d 'de' MMMM 'de' yyyy", { locale: es })}`
    : "Todo el historial";

  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>${title}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; max-width: 1000px; margin: 0 auto; }
        h1 { color: #1F4E79; text-align: center; margin-bottom: 5px; }
        .period { text-align: center; color: #666; margin-bottom: 20px; }
        .date { text-align: center; color: #999; font-size: 12px; margin-bottom: 30px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th { background-color: #1F4E79; color: white; padding: 12px; text-align: left; }
        td { border: 1px solid #ddd; padding: 10px; }
        tr:nth-child(even) { background-color: #f5f5f5; }
        .footer { text-align: center; margin-top: 40px; color: #666; font-size: 11px; border-top: 1px solid #ddd; padding-top: 20px; }
        @media print {
          body { padding: 0; }
          .footer { position: fixed; bottom: 0; width: 100%; background: white; }
        }
      </style>
    </head>
    <body>
      <h1>${title}</h1>
      <p class="period">${periodText}</p>
      <p class="date">Generado el ${format(new Date(), "d 'de' MMMM 'de' yyyy 'a las' HH:mm", { locale: es })}</p>
      <table>
        <thead>
          <tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>
      <div class="footer">
        <p><strong>FinanzasApp</strong> - Gestión de Finanzas Personales</p>
        <p>Este documento fue generado automáticamente. Para más información consulta la aplicación.</p>
      </div>
    </body>
    </html>
  `;
}
