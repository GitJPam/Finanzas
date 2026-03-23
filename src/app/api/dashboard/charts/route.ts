import { NextResponse } from "next/server";
import { 
  categories,
  mockMonthlyData, 
  mockBudgets,
  mockExpenses,
  mockIncomes
} from "@/lib/mock-data";

export async function GET() {
  try {
    // Calcular gastos por categoría
    const expensesByCategory = mockExpenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {} as Record<string, number>);

    // Filtrar categorías de gastos y agregar el monto gastado
    const expenseCategories = categories
      .filter(c => c.type === "EXPENSE")
      .map(cat => ({
        id: cat.id,
        name: cat.name,
        color: cat.color,
        icon: cat.icon,
        spent: expensesByCategory[cat.name] || 0,
      }));

    // Formatear presupuestos
    const budgets = mockBudgets.map(budget => ({
      id: budget.id,
      name: budget.category,
      amount: budget.budgeted,
      spent: budget.spent,
      category: budget.category,
    }));

    // Transacciones recientes (combinar gastos e ingresos con IDs únicos)
    const recentTransactions = [
      ...mockExpenses.map(e => ({
        id: `expense-${e.id}`,
        type: "expense" as const,
        description: e.description,
        amount: e.amount,
        category: e.category,
        date: e.date,
      })),
      ...mockIncomes.map(i => ({
        id: `income-${i.id}`,
        type: "income" as const,
        description: i.source,
        amount: i.amount,
        category: i.source,
        date: i.date,
      })),
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10);

    // Alertas de ejemplo
    const alerts = [
      { id: "alert-1", type: "budget_warning", message: "Presupuesto de Ocio cercano al límite", severity: "warning" },
      { id: "alert-2", type: "payment_due", message: "Pago de internet vence en 3 días", severity: "info" },
    ];

    // Próximos pagos de ejemplo
    const upcomingPayments = [
      { id: "payment-1", title: "Arriendo", amount: 1200000, dueDate: "2025-01-25" },
      { id: "payment-2", title: "Internet", amount: 55000, dueDate: "2025-01-20" },
    ];

    return NextResponse.json({
      success: true,
      data: {
        categories: expenseCategories,
        monthlyData: mockMonthlyData,
        budgets,
        recentTransactions,
        alerts,
        upcomingPayments,
      },
    });
  } catch (error) {
    console.error("Error fetching dashboard charts data:", error);
    return NextResponse.json(
      { success: false, error: "Error al obtener los datos de gráficos" },
      { status: 500 }
    );
  }
}
