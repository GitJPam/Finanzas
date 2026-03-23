"use client";

import { useState } from "react";
import { DashboardContent } from "@/components/dashboard";
import { ExpensesContent } from "@/components/expenses";
import { IncomesContent } from "@/components/incomes";
import { BudgetsContent } from "@/components/budgets";
import { DebtsContent } from "@/components/debts";
import { SavingsContent } from "@/components/savings";
import { RemindersContent } from "@/components/reminders";
import { ReportsContent } from "@/components/reports";
import { FamilyContent } from "@/components/family";
import { SettingsContent } from "@/components/settings";
import { AppSidebar, TabValue } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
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
} from "lucide-react";

const tabs: { value: TabValue; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { value: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { value: "expenses", label: "Gastos", icon: Receipt },
  { value: "incomes", label: "Ingresos", icon: TrendingUp },
  { value: "budgets", label: "Presupuestos", icon: PiggyBank },
  { value: "debts", label: "Deudas", icon: CreditCard },
  { value: "savings", label: "Ahorros", icon: Target },
  { value: "reminders", label: "Recordatorios", icon: Bell },
  { value: "reports", label: "Informes", icon: BarChart3 },
  { value: "family", label: "Familia", icon: Users },
  { value: "settings", label: "Configuración", icon: Settings },
];

function AppContent() {
  const [activeTab, setActiveTab] = useState<TabValue>("dashboard");

  const handleTabChange = (tab: TabValue) => {
    setActiveTab(tab);
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        {/* Sidebar para desktop */}
        <AppSidebar activeTab={activeTab} onTabChange={handleTabChange} />

        {/* Contenido principal */}
        <SidebarInset className="flex flex-col flex-1">
          {/* Header */}
          <header className="flex h-14 items-center gap-4 border-b bg-background px-4 lg:h-[60px]">
            <SidebarTrigger className="-ml-1 lg:hidden" />
            <Separator orientation="vertical" className="mr-2 h-4 lg:hidden" />
            <Header />
          </header>

          {/* Main content */}
          <main className="flex-1 overflow-auto p-4 md:p-6">
            <Tabs value={activeTab} onValueChange={(v) => handleTabChange(v as TabValue)} className="space-y-6">
              {/* Tabs de navegación superior */}
              <div className="w-full overflow-x-auto pb-2">
                <TabsList className="grid w-full grid-cols-5 lg:grid-cols-10 h-auto gap-1">
                  {tabs.map((tab) => (
                    <TabsTrigger
                      key={tab.value}
                      value={tab.value}
                      className="flex items-center gap-1.5 px-2 py-1.5 text-xs sm:text-sm"
                    >
                      <tab.icon className="h-4 w-4" />
                      <span className="hidden sm:inline">{tab.label}</span>
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>

              {/* Contenido de cada tab */}
              <TabsContent value="dashboard" className="mt-0">
                <DashboardContent />
              </TabsContent>
              <TabsContent value="expenses" className="mt-0">
                <ExpensesContent />
              </TabsContent>
              <TabsContent value="incomes" className="mt-0">
                <IncomesContent />
              </TabsContent>
              <TabsContent value="budgets" className="mt-0">
                <BudgetsContent />
              </TabsContent>
              <TabsContent value="debts" className="mt-0">
                <DebtsContent />
              </TabsContent>
              <TabsContent value="savings" className="mt-0">
                <SavingsContent />
              </TabsContent>
              <TabsContent value="reminders" className="mt-0">
                <RemindersContent />
              </TabsContent>
              <TabsContent value="reports" className="mt-0">
                <ReportsContent />
              </TabsContent>
              <TabsContent value="family" className="mt-0">
                <FamilyContent />
              </TabsContent>
              <TabsContent value="settings" className="mt-0">
                <SettingsContent />
              </TabsContent>
            </Tabs>
          </main>

          {/* Footer */}
          <Footer />
        </SidebarInset>
      </div>

      {/* Navegación móvil */}
      <MobileNav activeTab={activeTab} setActiveTab={handleTabChange} />
    </SidebarProvider>
  );
}

export default function Home() {
  // Por ahora mostramos la app directamente sin autenticación para desarrollo
  // En producción, descomentar la siguiente línea:
  // return <AuthWrapper />;
  return <AppContent />;
}
