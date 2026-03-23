"use client";

import { PlusCircle, PiggyBank, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { mockBudgets, formatCurrency } from "@/lib/mock-data";

export function BudgetsContent() {
  const totalBudgeted = mockBudgets.reduce((acc, b) => acc + b.budgeted, 0);
  const totalSpent = mockBudgets.reduce((acc, b) => acc + b.spent, 0);
  const overallPercentage = (totalSpent / totalBudgeted) * 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <PiggyBank className="h-6 w-6" />
            Presupuestos
          </h1>
          <p className="text-muted-foreground">
            Define y controla tus presupuestos mensuales
          </p>
        </div>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Nuevo Presupuesto
        </Button>
      </div>

      {/* Resumen General */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Resumen del Mes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Progreso General</span>
              <span className="font-medium">
                {formatCurrency(totalSpent)} / {formatCurrency(totalBudgeted)}
              </span>
            </div>
            <Progress value={overallPercentage} className="h-3" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{overallPercentage.toFixed(1)}% utilizado</span>
              <span>Disponible: {formatCurrency(totalBudgeted - totalSpent)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Presupuestos por Categoría */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
        {mockBudgets.map((budget) => {
          const percentage = (budget.spent / budget.budgeted) * 100;
          const isOver = percentage > 100;

          return (
            <Card key={budget.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{budget.category}</CardTitle>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className={isOver ? "text-red-600 font-medium" : ""}>
                      {formatCurrency(budget.spent)}
                    </span>
                    <span className="text-muted-foreground">
                      de {formatCurrency(budget.budgeted)}
                    </span>
                  </div>
                  <Progress
                    value={Math.min(percentage, 100)}
                    className={`h-2 ${isOver ? "[&>div]:bg-red-500" : percentage > 80 ? "[&>div]:bg-yellow-500" : "[&>div]:bg-green-500"}`}
                  />
                  <div className="flex justify-between text-xs">
                    <span className={isOver ? "text-red-600" : "text-muted-foreground"}>
                      {percentage.toFixed(1)}%
                    </span>
                    <span className="text-muted-foreground">
                      {isOver ? "Excedido" : `Restante: ${formatCurrency(budget.budgeted - budget.spent)}`}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
