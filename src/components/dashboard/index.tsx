"use client";

import { useState, useMemo } from "react";
import { SummaryCards } from "./summary-cards";
import { ExpenseChart } from "./expense-chart";
import { IncomeExpenseChart } from "./income-expense-chart";
import { BudgetProgress } from "./budget-progress";
import { RecentTransactions } from "./recent-transactions";
import { QuickActions } from "./quick-actions";
import { AlertsPanel } from "./alerts-panel";
import { PeriodSelector, PeriodType, DateRange, getDateRangeForPeriod } from "./period-selector";
import { mockExpenses, mockIncomes, getAvailableYears } from "@/lib/historical-data";

export function DashboardContent() {
  const availableYears = useMemo(() => getAvailableYears(), []);
  const currentYear = new Date().getFullYear();
  
  const [period, setPeriod] = useState<PeriodType>("month");
  const [selectedYear, setSelectedYear] = useState<number>(
    availableYears.includes(currentYear) ? currentYear : availableYears[0]
  );
  const [dateRange, setDateRange] = useState<DateRange>(() => 
    getDateRangeForPeriod("month", currentYear)
  );

  const handlePeriodChange = (newPeriod: PeriodType) => {
    setPeriod(newPeriod);
    const year = newPeriod === "year" ? selectedYear : currentYear;
    setDateRange(getDateRangeForPeriod(newPeriod, year));
  };

  const handleYearChange = (newYear: number) => {
    setSelectedYear(newYear);
    if (period === "year") {
      setDateRange(getDateRangeForPeriod("year", newYear));
    }
  };

  const handleDateRangeChange = (newRange: DateRange) => {
    setDateRange(newRange);
  };

  // Filtrar datos por año seleccionado
  const filteredData = useMemo(() => {
    const yearExpenses = mockExpenses.filter(e => {
      const expYear = new Date(e.date).getFullYear();
      return expYear === selectedYear;
    });
    
    const yearIncomes = mockIncomes.filter(i => {
      const incYear = new Date(i.date).getFullYear();
      return incYear === selectedYear;
    });

    return { expenses: yearExpenses, incomes: yearIncomes };
  }, [selectedYear]);

  return (
    <div className="space-y-6">
      {/* Header con selector de período */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Panel de Control</h1>
          <p className="text-muted-foreground">
            Resumen de tus finanzas personales
          </p>
        </div>
        <PeriodSelector
          period={period}
          dateRange={dateRange}
          selectedYear={selectedYear}
          onPeriodChange={handlePeriodChange}
          onDateRangeChange={handleDateRangeChange}
          onYearChange={handleYearChange}
          availableYears={availableYears}
        />
      </div>

      {/* Resumen */}
      <SummaryCards 
        dateRange={dateRange} 
        period={period} 
      />

      {/* Gráficos */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        <ExpenseChart dateRange={dateRange} expenses={filteredData.expenses} />
        <IncomeExpenseChart 
          dateRange={dateRange} 
          period={period} 
          year={selectedYear} 
          expenses={filteredData.expenses} 
          incomes={filteredData.incomes} 
        />
      </div>

      {/* Acciones y Alertas */}
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        <QuickActions />
        <AlertsPanel />
        <BudgetProgress />
      </div>

      {/* Transacciones Recientes */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        <RecentTransactions 
          dateRange={dateRange} 
          expenses={filteredData.expenses} 
          incomes={filteredData.incomes} 
        />
      </div>
    </div>
  );
}
