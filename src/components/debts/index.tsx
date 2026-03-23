"use client";

import { PlusCircle, CreditCard, TrendingDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { mockDebts, formatCurrency } from "@/lib/mock-data";

export function DebtsContent() {
  const totalDebt = mockDebts.reduce((acc, d) => acc + d.remainingAmount, 0);
  const totalOriginal = mockDebts.reduce((acc, d) => acc + d.totalAmount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <CreditCard className="h-6 w-6" />
            Deudas
          </h1>
          <p className="text-muted-foreground">
            Controla y gestiona tus deudas
          </p>
        </div>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Nueva Deuda
        </Button>
      </div>

      {/* Resumen */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Deudas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-600">
              {formatCurrency(totalDebt)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pagado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">
              {formatCurrency(totalOriginal - totalDebt)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Progreso
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {((1 - totalDebt / totalOriginal) * 100).toFixed(1)}%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Lista de Deudas */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
        {mockDebts.map((debt) => {
          const percentage = ((debt.totalAmount - debt.remainingAmount) / debt.totalAmount) * 100;

          return (
            <Card key={debt.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{debt.name}</CardTitle>
                  <span className="text-sm text-muted-foreground">
                    {debt.interestRate}% interés
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Pagado</span>
                    <span className="font-medium">
                      {formatCurrency(debt.totalAmount - debt.remainingAmount)} / {formatCurrency(debt.totalAmount)}
                    </span>
                  </div>
                  <Progress value={percentage} className="h-2" />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{percentage.toFixed(1)}% pagado</span>
                    <span className="text-red-600 font-medium">
                      Restante: {formatCurrency(debt.remainingAmount)}
                    </span>
                  </div>
                  <Button variant="outline" className="w-full mt-2">
                    <TrendingDown className="mr-2 h-4 w-4" />
                    Registrar Pago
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
