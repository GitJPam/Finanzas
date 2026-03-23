"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Maximize2, BarChart3 } from "lucide-react"
import { formatCurrency } from "@/hooks/use-expenses"

interface ExpenseStatsProps {
  stats: {
    total: number
    min: number
    max: number
    avg: number
  }
}

export function ExpenseStats({ stats }: ExpenseStatsProps) {
  const statCards = [
    {
      title: "Total Gastado",
      value: stats.total,
      icon: TrendingDown,
      color: "text-red-500",
      bgColor: "bg-red-500/10",
      description: "Suma de todos los gastos",
    },
    {
      title: "Promedio",
      value: stats.avg,
      icon: TrendingUp,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
      description: "Promedio por gasto",
    },
    {
      title: "Mayor Gasto",
      value: stats.max,
      icon: Maximize2,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      description: "Gasto más alto",
    },
    {
      title: "Menor Gasto",
      value: stats.min,
      icon: BarChart3,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      description: "Gasto más bajo",
    },
  ]

  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      {statCards.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.title}
            </CardTitle>
            <div className={`p-2 rounded-full ${stat.bgColor}`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stat.color}`}>
              {formatCurrency(stat.value)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {stat.description}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
