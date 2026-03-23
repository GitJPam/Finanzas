"use client";

import { useState } from "react";
import { PlusCircle, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ExpenseTable } from "./expense-table";
import { ExpenseForm } from "./expense-form";

export function ExpensesContent() {
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Receipt className="h-6 w-6" />
            Gastos
          </h1>
          <p className="text-muted-foreground">
            Gestiona y visualiza todos tus gastos
          </p>
        </div>
        <Button onClick={() => setIsFormOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Nuevo Gasto
        </Button>
      </div>

      {/* Tabla de gastos */}
      <ExpenseTable />

      {/* Formulario de nuevo gasto */}
      <ExpenseForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={(data) => {
          console.log("Nuevo gasto:", data);
        }}
      />
    </div>
  );
}
