"use client";

import { useState, useMemo } from "react";
import { BarChart3, Calendar, TrendingUp, TrendingDown } from "lucide-react";
import { ExportDialog } from "@/components/shared/export-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart as RechartsPie, Pie, Cell } from "recharts";
import { 
  mockExpenses, 
  mockIncomes, 
  getAvailableYears, 
  formatCurrency, 
  categories,
  getYearlySummary 
} from "@/lib/historical-data";

const COLORS = categories.filter((c) => c.type === "EXPENSE").map((c) => c.color);

const MONTHS = [
  "Ene", "Feb", "Mar", "Abr", "May", "Jun",
  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"
];

export function ReportsContent() {
  const availableYears = useMemo(() => getAvailableYears(), []);
  const [selectedYear, setSelectedYear] = useState<number>(availableYears[0] || new Date().getFullYear());

  // Filtrar datos por año seleccionado
  const yearData = useMemo(() => {
    const yearExpenses = mockExpenses.filter(e => new Date(e.date).getFullYear() === selectedYear);
    const yearIncomes = mockIncomes.filter(i => new Date(i.date).getFullYear() === selectedYear);
    return { expenses: yearExpenses, incomes: yearIncomes };
  }, [selectedYear]);

  // Calcular totales
  const totals = useMemo(() => {
    const totalIncomes = yearData.incomes.reduce((acc, i) => acc + i.amount, 0);
    const totalExpenses = yearData.expenses.reduce((acc, e) => acc + e.amount, 0);
    const balance = totalIncomes - totalExpenses;
    const dailyAverage = Math.round(totalExpenses / 365);
    return { totalIncomes, totalExpenses, balance, dailyAverage };
  }, [yearData]);

  // Gastos por categoría
  const expensesByCategory = useMemo(() => {
    const categoryTotals: Record<string, number> = {};
    yearData.expenses.forEach((expense) => {
      categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
    });
    return Object.entries(categoryTotals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [yearData.expenses]);

  // Ingresos por fuente
  const incomesBySource = useMemo(() => {
    const sourceTotals: Record<string, number> = {};
    yearData.incomes.forEach((income) => {
      sourceTotals[income.source] = (sourceTotals[income.source] || 0) + income.amount;
    });
    return Object.entries(sourceTotals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [yearData.incomes]);

  // Datos mensuales para el año seleccionado
  const monthlyData = useMemo(() => {
    return MONTHS.map((month, index) => {
      const monthNum = (index + 1).toString().padStart(2, '0');
      const monthExpenses = yearData.expenses
        .filter(e => e.date.startsWith(`${selectedYear}-${monthNum}`))
        .reduce((acc, e) => acc + e.amount, 0);
      const monthIncomes = yearData.incomes
        .filter(i => i.date.startsWith(`${selectedYear}-${monthNum}`))
        .reduce((acc, i) => acc + i.amount, 0);
      return {
        month,
        ingresos: monthIncomes,
        gastos: monthExpenses,
      };
    });
  }, [yearData, selectedYear]);

  // Comparación con año anterior
  const comparisonData = useMemo(() => {
    const prevYear = selectedYear + 1;
    const prevYearExpenses = mockExpenses.filter(e => new Date(e.date).getFullYear() === prevYear);
    const prevYearIncomes = mockIncomes.filter(i => new Date(i.date).getFullYear() === prevYear);
    
    const prevTotalIncomes = prevYearIncomes.reduce((acc, i) => acc + i.amount, 0);
    const prevTotalExpenses = prevYearExpenses.reduce((acc, e) => acc + e.amount, 0);

    const incomeChange = prevTotalIncomes > 0 
      ? ((totals.totalIncomes - prevTotalIncomes) / prevTotalIncomes * 100).toFixed(1)
      : 0;
    const expenseChange = prevTotalExpenses > 0 
      ? ((totals.totalExpenses - prevTotalExpenses) / prevTotalExpenses * 100).toFixed(1)
      : 0;

    return {
      prevYear,
      prevTotalIncomes,
      prevTotalExpenses,
      incomeChange,
      expenseChange,
      hasPrevYearData: prevYearExpenses.length > 0 || prevYearIncomes.length > 0
    };
  }, [selectedYear, totals]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="h-6 w-6" />
            Informes y Reportes
          </h1>
          <p className="text-muted-foreground">
            Analiza tus finanzas con gráficos detallados
          </p>
        </div>
        <div className="flex gap-2">
          <Select 
            value={selectedYear.toString()} 
            onValueChange={(v) => setSelectedYear(parseInt(v))}
          >
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Año" />
            </SelectTrigger>
            <SelectContent>
              {availableYears.map((year) => (
                <SelectItem key={year} value={year.toString()}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <ExportDialog />
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Resumen</TabsTrigger>
          <TabsTrigger value="expenses">Gastos</TabsTrigger>
          <TabsTrigger value="income">Ingresos</TabsTrigger>
          <TabsTrigger value="comparison">Comparación</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Tarjetas de resumen */}
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Ingresos {selectedYear}</p>
                    <p className="text-xl font-bold text-green-600">{formatCurrency(totals.totalIncomes)}</p>
                    {comparisonData.hasPrevYearData && (
                      <p className={`text-xs ${Number(comparisonData.incomeChange) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {Number(comparisonData.incomeChange) >= 0 ? '+' : ''}{comparisonData.incomeChange}% vs {comparisonData.prevYear}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <TrendingDown className="h-5 w-5 text-red-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Gastos {selectedYear}</p>
                    <p className="text-xl font-bold text-red-600">{formatCurrency(totals.totalExpenses)}</p>
                    {comparisonData.hasPrevYearData && (
                      <p className={`text-xs ${Number(comparisonData.expenseChange) <= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {Number(comparisonData.expenseChange) >= 0 ? '+' : ''}{comparisonData.expenseChange}% vs {comparisonData.prevYear}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Balance {selectedYear}</p>
                    <p className={`text-xl font-bold ${totals.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(totals.balance)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-purple-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Promedio Diario</p>
                    <p className="text-xl font-bold">{formatCurrency(totals.dailyAverage)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Gráfico de evolución */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Evolución Mensual - {selectedYear}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
                    <Tooltip formatter={(v: number) => formatCurrency(v)} />
                    <Legend />
                    <Line type="monotone" dataKey="ingresos" name="Ingresos" stroke="#22C55E" strokeWidth={2} />
                    <Line type="monotone" dataKey="gastos" name="Gastos" stroke="#EF4444" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4">
          <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Gastos por Categoría - {selectedYear}</CardTitle>
              </CardHeader>
              <CardContent>
                {expensesByCategory.length === 0 ? (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No hay gastos registrados para {selectedYear}
                  </div>
                ) : (
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPie>
                        <Pie
                          data={expensesByCategory}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={2}
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {expensesByCategory.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(v: number) => formatCurrency(v)} />
                      </RechartsPie>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Detalle por Categoría</CardTitle>
              </CardHeader>
              <CardContent>
                {expensesByCategory.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    No hay gastos registrados para {selectedYear}
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[300px] overflow-y-auto">
                    {expensesByCategory.map((item, index) => (
                      <div key={item.name} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          <span className="text-sm">{item.name}</span>
                        </div>
                        <span className="font-medium">{formatCurrency(item.value)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="income" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Fuentes de Ingreso - {selectedYear}</CardTitle>
            </CardHeader>
            <CardContent>
              {incomesBySource.length === 0 ? (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  No hay ingresos registrados para {selectedYear}
                </div>
              ) : (
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={incomesBySource}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                      <XAxis dataKey="name" />
                      <YAxis tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
                      <Tooltip formatter={(v: number) => formatCurrency(v)} />
                      <Bar dataKey="value" name="Ingresos" fill="#22C55E" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Detalle de Ingresos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {incomesBySource.map((item) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <span className="text-sm">{item.name}</span>
                    <span className="font-medium text-green-600">{formatCurrency(item.value)}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comparison" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Comparación Mensual - {selectedYear}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
                    <Tooltip formatter={(v: number) => formatCurrency(v)} />
                    <Legend />
                    <Bar dataKey="ingresos" name="Ingresos" fill="#22C55E" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="gastos" name="Gastos" fill="#EF4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Resumen anual histórico */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Historial Anual</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {availableYears.slice(0, 10).map((year) => {
                  const summary = getYearlySummary(year);
                  return (
                    <div key={year} className="flex items-center justify-between py-2 border-b last:border-0">
                      <span className="font-medium">{year}</span>
                      <div className="flex gap-4 text-sm">
                        <span className="text-green-600">{formatCurrency(summary.totalIncomes)}</span>
                        <span className="text-red-600">{formatCurrency(summary.totalExpenses)}</span>
                        <span className={summary.balance >= 0 ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                          {formatCurrency(summary.balance)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 flex gap-4 text-xs text-muted-foreground">
                <span>🟢 Ingresos</span>
                <span>🔴 Gastos</span>
                <span>⚫ Balance</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
