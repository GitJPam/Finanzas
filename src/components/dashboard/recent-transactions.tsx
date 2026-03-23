"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDate, mockExpenses, mockIncomes } from "@/lib/historical-data";
import { TrendingDown, TrendingUp } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DateRange } from "./period-selector";
import { isWithinInterval, parseISO } from "date-fns";
import { useMemo } from "react";

interface RecentTransactionsProps {
  dateRange: DateRange;
  expenses: typeof mockExpenses;
  incomes: typeof mockIncomes;
}

export function RecentTransactions({ dateRange, expenses, incomes }: RecentTransactionsProps) {
  // Filter transactions by date range
  const transactions = useMemo(() => {
    const filteredExpenses = expenses.filter((e) => {
      const date = parseISO(e.date);
      return isWithinInterval(date, { start: dateRange.from, end: dateRange.to });
    });

    const filteredIncomes = incomes.filter((i) => {
      const date = parseISO(i.date);
      return isWithinInterval(date, { start: dateRange.from, end: dateRange.to });
    });

    // Combine and sort transactions with unique IDs
    return [
      ...filteredExpenses.map(e => ({ 
        ...e, 
        type: "expense" as const, 
        source: e.description, 
        uniqueId: `expense-${e.id}` 
      })),
      ...filteredIncomes.map(i => ({ 
        ...i, 
        type: "income" as const, 
        category: i.source, 
        uniqueId: `income-${i.id}` 
      })),
    ]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);
  }, [expenses, incomes, dateRange.from, dateRange.to]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Transacciones Recientes</CardTitle>
          <span className="text-sm text-muted-foreground">
            {transactions.length} transacciones
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[280px] pr-4">
          {transactions.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              No hay transacciones en este período
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx) => (
                <div key={tx.uniqueId} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${tx.type === "income" ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"}`}>
                      {tx.type === "income" ? (
                        <TrendingUp className="h-4 w-4" />
                      ) : (
                        <TrendingDown className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{tx.type === "income" ? tx.source : tx.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {tx.type === "income" ? tx.source : tx.category} • {formatDate(tx.date)}
                      </p>
                    </div>
                  </div>
                  <span className={`font-medium ${tx.type === "income" ? "text-green-600" : "text-red-600"}`}>
                    {tx.type === "income" ? "+" : "-"}{formatCurrency(tx.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
