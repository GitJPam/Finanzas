"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { LoginForm } from "@/components/auth/login-form";
import { RegisterForm } from "@/components/auth/register-form";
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
  LayoutDashboard, Receipt, TrendingUp, PiggyBank,
  CreditCard, Target, Bell, BarChart3, Users, Settings,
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
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar activeTab={activeTab} onTabChange={setActiveTab} />
        <SidebarInset className="flex flex-col flex-1">
          <header className="flex h-14 items-center gap-4 border-b bg-background px-4 lg:h-[60px]">
            <SidebarTrigger className="-ml-1 lg:hidden" />
            <Separator orientation="vertical" className="mr-2 h-4 lg:hidden" />
            <Header />
          </header>
          <main className="flex-1 overflow-auto p-4 md:p-6">
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabValue)} className="space-y-6">
              <div className="w-full overflow-x-auto pb-2">
                <TabsList className="grid w-full grid-cols-5 lg:grid-cols-10 h-auto gap-1">
                  {tabs.map((tab) => (
                    <TabsTrigger key={tab.value} value={tab.value} className="flex items-center gap-1.5 px-2 py-1.5 text-xs sm:text-sm">
                      <tab.icon className="h-4 w-4" />
                      <span className="hidden sm:inline">{tab.label}</span>
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>
              <TabsContent value="dashboard"><DashboardContent /></TabsContent>
              <TabsContent value="expenses"><ExpensesContent /></TabsContent>
              <TabsContent value="incomes"><IncomesContent /></TabsContent>
              <TabsContent value="budgets"><BudgetsContent /></TabsContent>
              <TabsContent value="debts"><DebtsContent /></TabsContent>
              <TabsContent value="savings"><SavingsContent /></TabsContent>
              <TabsContent value="reminders"><RemindersContent /></TabsContent>
              <TabsContent value="reports"><ReportsContent /></TabsContent>
              <TabsContent value="family"><FamilyContent /></TabsContent>
              <TabsContent value="settings"><SettingsContent /></TabsContent>
            </Tabs>
          </main>
          <Footer />
        </SidebarInset>
      </div>
      <MobileNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </SidebarProvider>
  );
}

export function AuthWrapper() {
  const { data: session, status } = useSession();
  const [showLogin, setShowLogin] = useState(true);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (session?.user) {
    return <AppContent />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">FinanzasApp</h1>
          <p className="text-muted-foreground mt-2">Gestiona tus finanzas personales</p>
        </div>
        {showLogin ? (
          <LoginForm onToggleForm={() => setShowLogin(false)} />
        ) : (
          <RegisterForm onToggleForm={() => setShowLogin(true)} />
        )}
      </div>
    </div>
  );
}
