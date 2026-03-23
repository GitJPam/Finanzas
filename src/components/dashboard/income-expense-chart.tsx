"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { mockExpenses, mockIncomes } from "@/lib/historical-data";
import { DateRange, PeriodType } from "./period-selector";
import { format, isWithinInterval, parseISO, eachDayOfInterval, eachWeekOfInterval, eachMonthOfInterval, endOfWeek, endOfMonth } from "date-fns";
import { es } from "date-fns/locale";
import { useMemo } from "react";

interface IncomeExpenseChartProps {
  dateRange: DateRange;
  period: PeriodType;
  year: number;
  expenses: typeof mockExpenses;
  incomes: typeof mockIncomes;
}

export function IncomeExpenseChart({ dateRange, period, year, expenses, incomes }: IncomeExpenseChartProps) {
  // Memoize filtered data
  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      const date = parseISO(e.date);
      return isWithinInterval(date, { start: dateRange.from, end: dateRange.to });
    });
  }, [expenses, dateRange.from, dateRange.to]);

  const filteredIncomes = useMemo(() => {
    return incomes.filter((i) => {
      const date = parseISO(i.date);
      return isWithinInterval(date, { start: dateRange.from, end: dateRange.to });
    });
  }, [incomes, dateRange.from, dateRange.to]);

  // Group data by appropriate time unit based on period
  const chartData = useMemo(() => {
    const totalDays = Math.ceil((dateRange.to.getTime() - dateRange.from.getTime()) / (1000 * 60 * 60 * 24));

    let intervals: Date[] = [];
    let formatStr = "dd MMM";

    if (period === "week" || totalDays <= 14) {
      intervals = eachDayOfInterval({ start: dateRange.from, end: dateRange.to });
      formatStr = "EEE d";
    } else if (period === "month" || period === "quarter" || totalDays <= 90) {
      intervals = eachWeekOfInterval({ start: dateRange.from, end: dateRange.to }, { weekStartsOn: 1 });
      formatStr = "'Sem' w";
    } else {
      intervals = eachMonthOfInterval({ start: dateRange.from, end: dateRange.to });
      formatStr = "MMM";
    }

    // Group expenses and incomes by interval
    return intervals.map((intervalStart) => {
      let intervalEnd: Date;

      if (period === "week" || totalDays <= 14) {
        intervalEnd = intervalStart;
      } else if (period === "month" || period === "quarter" || totalDays <= 90) {
        intervalEnd = endOfWeek(intervalStart, { weekStartsOn: 1 });
      } else {
        intervalEnd = endOfMonth(intervalStart);
      }

      if (intervalEnd > dateRange.to) {
        intervalEnd = dateRange.to;
      }

      const dayExpenses = filteredExpenses
        .filter((e) => {
          const date = parseISO(e.date);
          return isWithinInterval(date, { start: intervalStart, end: intervalEnd });
        })
        .reduce((acc, e) => acc + e.amount, 0);

      const dayIncomes = filteredIncomes
        .filter((i) => {
          const date = parseISO(i.date);
          return isWithinInterval(date, { start: intervalStart, end: intervalEnd });
        })
        .reduce((acc, i) => acc + i.amount, 0);

      return {
        name: format(intervalStart, formatStr, { locale: es }),
        fullName: format(intervalStart, "d 'de' MMMM", { locale: es }),
        ingresos: dayIncomes,
        gastos: dayExpenses,
      };
    });
  }, [filteredExpenses, filteredIncomes, period, dateRange]);

  // Calculate totals
  const totalIngresos = chartData.reduce((acc, d) => acc + d.ingresos, 0);
  const totalGastos = chartData.reduce((acc, d) => acc + d.gastos, 0);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Ingresos vs Gastos - {year}</CardTitle>
          <div className="flex gap-4 text-sm">
            <span className="text-green-600 font-medium">
              Total: {formatCurrency(totalIngresos)}
            </span>
            <span className="text-red-600 font-medium">
              Total: {formatCurrency(totalGastos)}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            No hay datos para este período
          </div>
        ) : (
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11 }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tickFormatter={(value) =>
                    value >= 1000000 ? `${(value / 1000000).toFixed(1)}M` : `${(value / 1000).toFixed(0)}K`
                  }
                  tick={{ fontSize: 11 }}
                />
                <Tooltip
                  formatter={(value: number) =>
                    new Intl.NumberFormat("es-CO", {
                      style: "currency",
                      currency: "COP",
                      minimumFractionDigits: 0,
                    }).format(value)
                  }
                  labelFormatter={(label, payload) => {
                    if (payload && payload[0]?.payload?.fullName) {
                      return payload[0].payload.fullName;
                    }
                    return label;
                  }}
                />
                <Legend />
                <Bar dataKey="ingresos" name="Ingresos" fill="#22C55E" radius={[4, 4, 0, 0]} />
                <Bar dataKey="gastos" name="Gastos" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
  }).format(amount);
}
