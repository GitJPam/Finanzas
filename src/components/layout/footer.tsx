"use client";

import { HelpCircle, BookOpen, Github } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export function Footer() {
  return (
    <footer className="border-t bg-background py-4 px-6 mt-auto">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-foreground">FinanzasApp</span>
          <span>v1.0.0</span>
        </div>
        <div className="flex items-center gap-4">
          <a
            href="#"
            className="flex items-center gap-1 hover:text-foreground transition-colors"
          >
            <HelpCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Ayuda</span>
          </a>
          <a
            href="#"
            className="flex items-center gap-1 hover:text-foreground transition-colors"
          >
            <BookOpen className="h-4 w-4" />
            <span className="hidden sm:inline">Manual</span>
          </a>
        </div>
        <div className="text-xs">
          © {new Date().getFullYear()} FinanzasApp. Todos los derechos reservados.
        </div>
      </div>
    </footer>
  );
}
