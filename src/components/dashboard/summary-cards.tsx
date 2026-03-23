"use client";

import { TrendingUp, TrendingDown, Wallet, PiggyBank } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/historical-data";
import { DateRange, PeriodType } from "./period-selector";
import { isWithinInterval, parseISO, subMonths, subWeeks, subYears } from "date-fns";
import { useMemo } from "react";
import { mockExpenses, mockIncomes } from "@/lib/historical-data";

interface SummaryCardProps {
  title: string;
  value: number;
  change?: number;
  icon: "wallet" | "trending-up" | "trending-down" | "piggybank";
  currency?: string;
}

const iconMap = {
  wallet: Wallet,
  "trending-up": TrendingUp,
  "trending-down": TrendingDown,
  piggybank: PiggyBank,
};

export function SummaryCard({ title, value, change, icon, currency = "COP" }: SummaryCardProps) {
  const Icon = iconMap[icon];
  const isPositive = change && change >= 0;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{formatCurrency(value, currency)}</div>
        {change !== undefined && (
          <p className={`text-xs mt-1 flex items-center gap-1 ${isPositive ? "text-green-600" : "text-red-600"}`}>
            {isPositive ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            <span>{Math.abs(change).toFixed(1)}% vs período anterior</span>
          </p>
        )}
      </CardContent>
    </Card>
  );
}

interface SummaryCardsProps {
  dateRange: DateRange;
  period: PeriodType;
}

// Filter transactions by date range
function filterByDateRange<T extends { date: string }>(items: T[], range: DateRange): T[] {
  return items.filter((item) => {
    const itemDate = parseISO(item.date);
    return isWithinInterval(itemDate, { start: range.from, end: range.to });
  });
}

// Get previous period for comparison
function getPreviousPeriod(range: DateRange, period: PeriodType): DateRange {
  const duration = range.to.getTime() - range.from.getTime();

  switch (period) {
    case "week":
      return {
        from: subWeeks(range.from, 1),
        to: subWeeks(range.to, 1),
      };
    case "month":
      return {
        from: subMonths(range.from, 1),
        to: subMonths(range.to, 1),
      };
    case "quarter":
      return {
        from: subMonths(range.from, 3),
        to: subMonths(range.to, 3),
      };
    case "year":
      return {
        from: subYears(range.from, 1),
        to: subYears(range.to, 1),
      };
    default:
      return {
        from: new Date(range.from.getTime() - duration),
        to: new Date(range.to.getTime() - duration),
      };
  }
}

export function SummaryCards({ dateRange, period }: SummaryCardsProps) {
  // Memoize filtered data
  const { currentExpenses, currentIncomes, previousExpenses, previousIncomes } = useMemo(() => {
    const currentExpenses = filterByDateRange(mockExpenses, dateRange);
    const currentIncomes = filterByDateRange(mockIncomes, dateRange);
    const previousRange = getPreviousPeriod(dateRange, period);
    const previousExpenses = filterByDateRange(mockExpenses, previousRange);
    const previousIncomes = filterByDateRange(mockIncomes, previousRange);

    return { currentExpenses, currentIncomes, previousExpenses, previousIncomes };
  }, [dateRange, period]);

  const totalExpenses = currentExpenses.reduce((acc, e) => acc + e.amount, 0);
  const totalIncomes = currentIncomes.reduce((acc, i) => acc + i.amount, 0);
  const balance = totalIncomes - totalExpenses;
  const savingsRate = totalIncomes > 0 ? ((balance / totalIncomes) * 100) : 0;

  const prevTotalExpenses = previousExpenses.reduce((acc, e) => acc + e.amount, 0);
  const prevTotalIncomes = previousIncomes.reduce((acc, i) => acc + i.amount, 0);
  const prevBalance = prevTotalIncomes - prevTotalExpenses;

  // Calculate percentage changes
  const calculateChange = (current: number, previous: number): number => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  };

  const balanceChange = calculateChange(balance, prevBalance);
  const ingresosChange = calculateChange(totalIncomes, prevTotalIncomes);
  const gastosChange = calculateChange(totalExpenses, prevTotalExpenses);

  const data = {
    balance,
    balanceChange,
    ingresos: totalIncomes,
    ingresosChange,
    gastos: totalExpenses,
    gastosChange,
    ahorro: balance,
    ahorroRate: savingsRate,
  };

  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      <SummaryCard
        title="Balance"
        value={data.balance}
        change={data.balanceChange}
        icon="wallet"
      />
      <SummaryCard
        title="Total Ingresos"
        value={data.ingresos}
        change={data.ingresosChange}
        icon="trending-up"
      />
      <SummaryCard
        title="Total Gastos"
        value={data.gastos}
        change={data.gastosChange}
        icon="trending-down"
      />
      <SummaryCard
        title={`Ahorro (${data.ahorroRate.toFixed(1)}%)`}
        value={data.ahorro}
        change={data.balanceChange}
        icon="piggybank"
      />
    </div>
  );
}
