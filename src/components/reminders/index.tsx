"use client";

import { PlusCircle, Bell, Check, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { formatCurrency, formatDate } from "@/lib/mock-data";

const mockReminders = [
  { id: "1", title: "Pago de Arriendo", amount: 1200000, dueDate: "2025-01-25", isPaid: false, category: "Hogar" },
  { id: "2", title: "Factura de Luz", amount: 85000, dueDate: "2025-01-20", isPaid: false, category: "Servicios" },
  { id: "3", title: "Netflix", amount: 28900, dueDate: "2025-01-15", isPaid: true, category: "Suscripciones" },
  { id: "4", title: "Tarjeta de Crédito", amount: 450000, dueDate: "2025-01-28", isPaid: false, category: "Deudas" },
  { id: "5", title: "Gimnasio", amount: 60000, dueDate: "2025-01-10", isPaid: true, category: "Personal" },
];

export function RemindersContent() {
  const pendingReminders = mockReminders.filter((r) => !r.isPaid);
  const paidReminders = mockReminders.filter((r) => r.isPaid);
  const totalPending = pendingReminders.reduce((acc, r) => acc + (r.amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Bell className="h-6 w-6" />
            Recordatorios de Pago
          </h1>
          <p className="text-muted-foreground">
            No olvides tus pagos pendientes
          </p>
        </div>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Nuevo Recordatorio
        </Button>
      </div>

      {/* Resumen */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pagos Pendientes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-yellow-600">{pendingReminders.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total a Pagar
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-600">{formatCurrency(totalPending)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pagados este Mes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">{paidReminders.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Lista de Recordatorios */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Próximos Pagos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockReminders.map((reminder) => {
              const daysUntil = Math.ceil(
                (new Date(reminder.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
              );
              const isUrgent = daysUntil <= 3 && !reminder.isPaid;

              return (
                <div
                  key={reminder.id}
                  className={`flex items-center justify-between p-4 rounded-lg border ${
                    reminder.isPaid
                      ? "bg-green-50 border-green-200"
                      : isUrgent
                      ? "bg-red-50 border-red-200"
                      : "bg-muted/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Checkbox checked={reminder.isPaid} className="data-[state=checked]:bg-green-600" />
                    <div>
                      <p className={`font-medium ${reminder.isPaid ? "line-through text-muted-foreground" : ""}`}>
                        {reminder.title}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Badge variant="outline" className="text-xs">
                          {reminder.category}
                        </Badge>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDate(reminder.dueDate)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`font-medium ${reminder.isPaid ? "text-green-600" : ""}`}>
                      {formatCurrency(reminder.amount || 0)}
                    </span>
                    {reminder.isPaid && <Check className="h-4 w-4 text-green-600" />}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
