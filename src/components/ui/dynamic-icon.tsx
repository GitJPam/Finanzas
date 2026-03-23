"use client";

import * as LucideIcons from "lucide-react";

interface DynamicIconProps {
  name: string;
  className?: string;
  style?: React.CSSProperties;
}

// Componente para renderizar iconos de Lucide dinámicamente
export function DynamicIcon({ name, className, style }: DynamicIconProps) {
  const iconName = name as keyof typeof LucideIcons;
  const Icon = LucideIcons[iconName] as React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  
  if (!Icon) {
    return <LucideIcons.Wallet className={className} style={style} />;
  }
  
  return <Icon className={className} style={style} />;
}
