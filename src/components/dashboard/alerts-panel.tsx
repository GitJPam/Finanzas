"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, Bell, CreditCard, Target } from "lucide-react";
import { mockDebts, mockSavingsGoals, formatCurrency } from "@/lib/mock-data";

export function AlertsPanel() {
  const alerts = [
    {
      id: 1,
      type: "warning",
      icon: AlertTriangle,
      title: "Presupuesto excedido",
      description: "Has excedido el presupuesto de Ocio en un 15%",
      color: "text-yellow-600",
    },
    {
      id: 2,
      type: "info",
      icon: CreditCard,
      title: "Deuda próxima a vencer",
      description: `Tarjeta de Crédito: ${formatCurrency(mockDebts[0].remainingAmount)} restantes`,
      color: "text-blue-600",
    },
    {
      id: 3,
      type: "success",
      icon: Target,
      title: "Meta de ahorro",
      description: `"Vacaciones" al 50% completado`,
      color: "text-green-600",
    },
    {
      id: 4,
      type: "info",
      icon: Bell,
      title: "Recordatorio",
      description: "Pago de internet vence en 3 días",
      color: "text-blue-600",
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Alertas y Recordatorios
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
            >
              <alert.icon className={`h-5 w-5 mt-0.5 ${alert.color}`} />
              <div>
                <p className="font-medium text-sm">{alert.title}</p>
                <p className="text-xs text-muted-foreground">{alert.description}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
