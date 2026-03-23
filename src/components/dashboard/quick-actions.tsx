"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, FileBarChart, Receipt, TrendingUp } from "lucide-react";

interface QuickActionsProps {
  onAddExpense?: () => void;
  onAddIncome?: () => void;
  onShowReports?: () => void;
}

export function QuickActions({ onAddExpense, onAddIncome, onShowReports }: QuickActionsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Acciones Rápidas</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          <Button 
            variant="outline" 
            className="h-auto py-4 flex-col gap-2"
            onClick={onAddExpense}
          >
            <Receipt className="h-5 w-5 text-red-500" />
            <span className="text-sm">Nuevo Gasto</span>
          </Button>
          <Button 
            variant="outline" 
            className="h-auto py-4 flex-col gap-2"
            onClick={onAddIncome}
          >
            <TrendingUp className="h-5 w-5 text-green-500" />
            <span className="text-sm">Nuevo Ingreso</span>
          </Button>
          <Button 
            variant="outline" 
            className="h-auto py-4 flex-col gap-2 col-span-2"
            onClick={onShowReports}
          >
            <FileBarChart className="h-5 w-5 text-blue-500" />
            <span className="text-sm">Ver Informes</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
