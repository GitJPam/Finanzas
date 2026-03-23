"use client";

import { useState } from "react";
import { DashboardContent } from "@/components/dashboard";
import { ExpensesContent } from "@/components/expenses";
import { IncomesContent } from "@/components/incomes";
import { BudgetsContent } from "@/components/budgets";
import { DebtsContent } from "@/components/debts";
import { RemindersContent } from "@/components/reminders";
import { ReportsContent } from "@/components/reports";
import { FamilyContent } from "@/components/family";
import { SettingsContent } from "@/components/settings";
import { AppSidebar, TabValue } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

export function AppContent() {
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
            {activeTab === "dashboard" && <DashboardContent />}
            {activeTab === "expenses" && <ExpensesContent />}
            {activeTab === "incomes" && <IncomesContent />}
            {activeTab === "budgets" && <BudgetsContent />}
            {activeTab === "debts" && <DebtsContent />}
            {activeTab === "reminders" && <RemindersContent />}
            {activeTab === "reports" && <ReportsContent />}
            {activeTab === "family" && <FamilyContent />}
            {activeTab === "settings" && <SettingsContent />}
          </main>
          <Footer />
        </SidebarInset>
      </div>
      <MobileNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </SidebarProvider>
  );
}