import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "No autorizado" },
        { status: 401 }
      )
    }

    const userId = session.user.id

    // Rango: año en curso
    const now = new Date()
    const yearStart = new Date(now.getFullYear(), 0, 1)
    const yearEnd = new Date(now.getFullYear(), 11, 31, 23, 59, 59)

    // Obtener gastos e ingresos del año en paralelo
    const [expenses, incomes, budgets, categories] = await Promise.all([
      db.expense.findMany({
        where: { userId, date: { gte: yearStart, lte: yearEnd } },
        include: { category: { select: { id: true, name: true, color: true, icon: true } } },
        orderBy: { date: "asc" },
      }),
      db.income.findMany({
        where: { userId, date: { gte: yearStart, lte: yearEnd } },
        orderBy: { date: "asc" },
      }),
      db.budget.findMany({
        where: { userId, isActive: true, year: now.getFullYear() },
        include: { category: { select: { id: true, name: true, icon: true, color: true } } },
      }),
      db.category.findMany({
        where: {
          OR: [{ userId: null }, { userId }],
          isActive: true,
          type: { in: ["EXPENSE", "BOTH"] },
        },
        select: { id: true, name: true, color: true, icon: true, type: true },
      }),
    ])

    // Gastos por categoría
    const expensesByCategory: Record<string, number> = {}
    for (const e of expenses) {
      const key = e.category.name
      expensesByCategory[key] = (expensesByCategory[key] ?? 0) + e.amountBase
    }

    const expenseCategories = categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      color: cat.color,
      icon: cat.icon,
      spent: expensesByCategory[cat.name] ?? 0,
    }))

    // Datos mensuales (12 meses)
    const monthlyData: { month: string; income: number; expense: number }[] = Array.from({ length: 12 }, (_, i) => ({
      month: new Date(now.getFullYear(), i, 1).toLocaleString("es-CO", { month: "short" }),
      income: 0,
      expense: 0,
    }))

    for (const e of expenses) {
      const m = new Date(e.date).getMonth()
      monthlyData[m].expense += e.amountBase
    }
    for (const i of incomes) {
      const m = new Date(i.date).getMonth()
      monthlyData[m].income += i.amountBase
    }

    // Presupuestos con gasto real del mes actual
    const currentMonth = now.getMonth() + 1
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)

    const monthExpenses = expenses.filter((e) => {
      const d = new Date(e.date)
      return d >= monthStart && d <= monthEnd
    })

    const spentByCategory: Record<string, number> = {}
    for (const e of monthExpenses) {
      spentByCategory[e.categoryId] = (spentByCategory[e.categoryId] ?? 0) + e.amountBase
    }

    const budgetsData = budgets
      .filter((b) => !b.month || b.month === currentMonth)
      .map((b) => ({
        id: b.id,
        name: b.name,
        amount: b.amount,
        spent: b.categoryId ? (spentByCategory[b.categoryId] ?? 0) : 0,
        category: b.category?.name ?? b.name,
      }))

    // Transacciones recientes (últimas 10)
    const recentTransactions = [
      ...expenses.map((e) => ({
        id: `expense-${e.id}`,
        type: "expense" as const,
        description: e.description ?? e.category.name,
        amount: e.amountBase,
        category: e.category.name,
        date: e.date.toISOString(),
      })),
      ...incomes.map((i) => ({
        id: `income-${i.id}`,
        type: "income" as const,
        description: i.description ?? i.source,
        amount: i.amountBase,
        category: i.source,
        date: i.date.toISOString(),
      })),
    ]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10)

    // Alertas reales: presupuestos que superan el 80%
    const alerts = budgetsData
      .filter((b) => b.amount > 0 && b.spent / b.amount >= 0.8)
      .map((b) => ({
        id: `budget-alert-${b.id}`,
        type: b.spent >= b.amount ? "budget_exceeded" : "budget_warning",
        message:
          b.spent >= b.amount
            ? `Presupuesto de ${b.category} excedido`
            : `Presupuesto de ${b.category} al ${Math.round((b.spent / b.amount) * 100)}%`,
        severity: b.spent >= b.amount ? "error" : "warning",
      }))

    // Próximos pagos (recordatorios pendientes)
    const upcomingPayments = await db.paymentReminder.findMany({
      where: {
        userId,
        isPaid: false,
        dueDate: { gte: now },
      },
      orderBy: { dueDate: "asc" },
      take: 5,
      select: { id: true, title: true, amount: true, dueDate: true },
    })

    return NextResponse.json({
      success: true,
      data: {
        categories: expenseCategories,
        monthlyData,
        budgets: budgetsData,
        recentTransactions,
        alerts,
        upcomingPayments: upcomingPayments.map((p) => ({
          id: p.id,
          title: p.title,
          amount: p.amount ?? 0,
          dueDate: p.dueDate.toISOString(),
        })),
      },
    })
  } catch (error) {
    console.error("Error fetching dashboard charts data:", error)
    return NextResponse.json(
      { success: false, error: "Error al obtener los datos de gráficos" },
      { status: 500 }
    )
  }
}
