"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  LayoutDashboard,
  Receipt,
  TrendingUp,
  PiggyBank,
  CreditCard,
  Target,
  Bell,
  BarChart3,
  Users,
  Settings,
  Menu,
} from "lucide-react";
import { TabValue } from "./sidebar";

const navItems: { value: TabValue; icon: React.ComponentType<{ className?: string }>; label: string }[] = [
  { value: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { value: "expenses", icon: Receipt, label: "Gastos" },
  { value: "budgets", icon: PiggyBank, label: "Presupuestos" },
];

const moreItems: { value: TabValue; icon: React.ComponentType<{ className?: string }>; label: string }[] = [
  { value: "incomes", icon: TrendingUp, label: "Ingresos" },
  { value: "debts", icon: CreditCard, label: "Deudas" },
  { value: "savings", icon: Target, label: "Ahorros" },
  { value: "reminders", icon: Bell, label: "Recordatorios" },
  { value: "reports", icon: BarChart3, label: "Informes" },
  { value: "family", icon: Users, label: "Familia" },
  { value: "settings", icon: Settings, label: "Configuración" },
];

interface MobileNavProps {
  activeTab: TabValue;
  setActiveTab: (tab: TabValue) => void;
}

export function MobileNav({ activeTab, setActiveTab }: MobileNavProps) {
  const [open, setOpen] = useState(false);

  const handleTabChange = (value: TabValue) => {
    setActiveTab(value);
    setOpen(false);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background md:hidden">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => (
          <Button
            key={item.value}
            variant="ghost"
            className={`flex flex-col items-center gap-1 h-auto py-2 px-3 ${
              activeTab === item.value ? "text-primary" : "text-muted-foreground"
            }`}
            onClick={() => handleTabChange(item.value)}
          >
            <item.icon className="h-5 w-5" />
            <span className="text-xs">{item.label}</span>
          </Button>
        ))}

        {/* Botón Más */}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              className="flex flex-col items-center gap-1 h-auto py-2 px-3 text-muted-foreground"
            >
              <Menu className="h-5 w-5" />
              <span className="text-xs">Más</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="h-[60vh] rounded-t-lg">
            <div className="grid grid-cols-3 gap-4 py-4">
              {moreItems.map((item) => (
                <Button
                  key={item.value}
                  variant="ghost"
                  className={`flex flex-col items-center gap-2 h-auto py-4 ${
                    activeTab === item.value ? "text-primary bg-primary/10" : ""
                  }`}
                  onClick={() => handleTabChange(item.value)}
                >
                  <item.icon className="h-6 w-6" />
                  <span className="text-xs">{item.label}</span>
                </Button>
              ))}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
