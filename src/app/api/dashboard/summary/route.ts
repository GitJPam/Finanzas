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
    const now = new Date()

    // Mes actual
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)

    // Mes anterior
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59)

    // Consultas en paralelo para mes actual y anterior
    const [
      currentExpenses,
      currentIncomes,
      prevExpenses,
      prevIncomes,
    ] = await Promise.all([
      db.expense.aggregate({
        where: { userId, date: { gte: currentMonthStart, lte: currentMonthEnd } },
        _sum: { amountBase: true },
        _count: true,
      }),
      db.income.aggregate({
        where: { userId, date: { gte: currentMonthStart, lte: currentMonthEnd } },
        _sum: { amountBase: true },
        _count: true,
      }),
      db.expense.aggregate({
        where: { userId, date: { gte: prevMonthStart, lte: prevMonthEnd } },
        _sum: { amountBase: true },
        _count: true,
      }),
      db.income.aggregate({
        where: { userId, date: { gte: prevMonthStart, lte: prevMonthEnd } },
        _sum: { amountBase: true },
        _count: true,
      }),
    ])

    const totalExpenses = currentExpenses._sum.amountBase ?? 0
    const totalIncomes = currentIncomes._sum.amountBase ?? 0
    const balance = totalIncomes - totalExpenses

    const prevTotalExpenses = prevExpenses._sum.amountBase ?? 0
    const prevTotalIncomes = prevIncomes._sum.amountBase ?? 0
    const prevBalance = prevTotalIncomes - prevTotalExpenses

    const pctChange = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0
      return parseFloat((((current - previous) / Math.abs(previous)) * 100).toFixed(1))
    }

    // Gastos por categoría del mes actual
    const expensesByCategory = await db.expense.groupBy({
      by: ["categoryId"],
      where: { userId, date: { gte: currentMonthStart, lte: currentMonthEnd } },
      _sum: { amountBase: true },
    })

    const categoryIds = expensesByCategory.map((e) => e.categoryId)
    const categoryNames = await db.category.findMany({
      where: { id: { in: categoryIds } },
      select: { id: true, name: true },
    })
    const nameMap = Object.fromEntries(categoryNames.map((c) => [c.id, c.name]))

    const expensesByCategoryNamed: Record<string, number> = {}
    for (const e of expensesByCategory) {
      const name = nameMap[e.categoryId] ?? e.categoryId
      expensesByCategoryNamed[name] = e._sum.amountBase ?? 0
    }

    return NextResponse.json({
      success: true,
      data: {
        balance,
        balanceChange: pctChange(balance, prevBalance),
        totalIncomes,
        incomesChange: pctChange(totalIncomes, prevTotalIncomes),
        totalExpenses,
        expensesChange: pctChange(totalExpenses, prevTotalExpenses),
        savings: balance,
        savingsChange: pctChange(balance, prevBalance),
        expenseCount: currentExpenses._count,
        incomeCount: currentIncomes._count,
        expensesByCategory: expensesByCategoryNamed,
      },
    })
  } catch (error) {
    console.error("Error fetching dashboard summary:", error)
    return NextResponse.json(
      { success: false, error: "Error al obtener el resumen del dashboard" },
      { status: 500 }
    )
  }
}
