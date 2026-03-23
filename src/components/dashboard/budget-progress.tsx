"use client";

import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { mockBudgets, formatCurrency } from "@/lib/mock-data";
import { AlertTriangle, CheckCircle } from "lucide-react";

export function BudgetProgress() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Presupuestos del Mes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {mockBudgets.map((budget) => {
          const percentage = (budget.spent / budget.budgeted) * 100;
          const isOver = percentage > 100;
          const isWarning = percentage > 80 && percentage <= 100;

          return (
            <div key={budget.id} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{budget.category}</span>
                <div className="flex items-center gap-2">
                  {isOver ? (
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                  ) : isWarning ? (
                    <AlertTriangle className="h-4 w-4 text-yellow-500" />
                  ) : (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  )}
                  <span className={isOver ? "text-red-500 font-medium" : ""}>
                    {formatCurrency(budget.spent)} / {formatCurrency(budget.budgeted)}
                  </span>
                </div>
              </div>
              <Progress 
                value={Math.min(percentage, 100)} 
                className={`h-2 ${isOver ? "[&>div]:bg-red-500" : isWarning ? "[&>div]:bg-yellow-500" : "[&>div]:bg-green-500"}`}
              />
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
