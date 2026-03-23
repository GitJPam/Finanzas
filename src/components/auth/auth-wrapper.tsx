"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { LoginForm } from "@/components/auth/login-form";
import { RegisterForm } from "@/components/auth/register-form";
import { UserMenu } from "@/components/auth/user-menu";
import { DashboardContent } from "@/components/dashboard";
import { Wallet } from "lucide-react";

export function AuthWrapper() {
  const { data: session, status } = useSession();
  const [showLogin, setShowLogin] = useState(true);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Usuario autenticado
  if (session?.user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
        <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-b sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Wallet className="h-8 w-8 text-primary" />
              <span className="text-xl font-bold">FinanzasApp</span>
            </div>
            <UserMenu user={session.user} />
          </div>
        </header>

        <main className="container mx-auto px-4 py-6">
          <DashboardContent />
        </main>
      </div>
    );
  }

  // Usuario no autenticado - mostrar formulario
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Wallet className="h-12 w-12 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">FinanzasApp</h1>
          <p className="text-muted-foreground mt-2">
            Gestiona tus finanzas personales de manera inteligente
          </p>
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
