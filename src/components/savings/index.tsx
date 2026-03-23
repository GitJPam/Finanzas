"use client";

import { PlusCircle, Target, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { mockSavingsGoals, formatCurrency, formatDate } from "@/lib/mock-data";

export function SavingsContent() {
  const totalTarget = mockSavingsGoals.reduce((acc, g) => acc + g.targetAmount, 0);
  const totalCurrent = mockSavingsGoals.reduce((acc, g) => acc + g.currentAmount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Target className="h-6 w-6" />
            Metas de Ahorro
          </h1>
          <p className="text-muted-foreground">
            Define y alcanza tus objetivos financieros
          </p>
        </div>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Nueva Meta
        </Button>
      </div>

      {/* Resumen */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Progreso Total</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total Ahorrado</span>
              <span className="font-medium">
                {formatCurrency(totalCurrent)} / {formatCurrency(totalTarget)}
              </span>
            </div>
            <Progress value={(totalCurrent / totalTarget) * 100} className="h-3" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{((totalCurrent / totalTarget) * 100).toFixed(1)}% completado</span>
              <span>Faltan: {formatCurrency(totalTarget - totalCurrent)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Metas */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
        {mockSavingsGoals.map((goal) => {
          const percentage = (goal.currentAmount / goal.targetAmount) * 100;

          return (
            <Card key={goal.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{goal.name}</CardTitle>
                  <span className="text-xs text-muted-foreground">
                    Fecha límite: {formatDate(goal.deadline)}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Ahorrado</span>
                    <span className="font-medium">
                      {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
                    </span>
                  </div>
                  <Progress value={percentage} className="h-2" />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{percentage.toFixed(1)}% completado</span>
                    <span>Faltan: {formatCurrency(goal.targetAmount - goal.currentAmount)}</span>
                  </div>
                  <Button variant="outline" className="w-full mt-2">
                    <TrendingUp className="mr-2 h-4 w-4" />
                    Agregar Aporte
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
