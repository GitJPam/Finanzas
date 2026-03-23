import { NextResponse } from "next/server";
import { mockExpenses, mockIncomes, formatCurrency } from "@/lib/mock-data";

export async function GET() {
  try {
    // Calcular totales
    const totalExpenses = mockExpenses.reduce((sum, e) => sum + e.amount, 0);
    const totalIncomes = mockIncomes.reduce((sum, i) => sum + i.amount, 0);
    const balance = totalIncomes - totalExpenses;

    // Calcular cambios respecto al mes anterior (simulado)
    const previousMonthExpenses = totalExpenses * 0.9; // Simulación
    const previousMonthIncomes = totalIncomes * 1.05; // Simulación
    
    const expensesChange = ((totalExpenses - previousMonthExpenses) / previousMonthExpenses) * 100;
    const incomesChange = ((totalIncomes - previousMonthIncomes) / previousMonthIncomes) * 100;
    const balanceChange = ((balance - (previousMonthIncomes - previousMonthExpenses)) / Math.abs(previousMonthIncomes - previousMonthExpenses)) * 100;

    // Gastos por categoría
    const expensesByCategory = mockExpenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {} as Record<string, number>);

    const summary = {
      balance,
      balanceChange: parseFloat(balanceChange.toFixed(1)),
      totalIncomes,
      incomesChange: parseFloat(incomesChange.toFixed(1)),
      totalExpenses,
      expensesChange: parseFloat(expensesChange.toFixed(1)),
      savings: balance,
      savingsChange: parseFloat(balanceChange.toFixed(1)),
      expenseCount: mockExpenses.length,
      incomeCount: mockIncomes.length,
      expensesByCategory,
    };

    return NextResponse.json({
      success: true,
      data: summary,
    });
  } catch (error) {
    console.error("Error fetching dashboard summary:", error);
    return NextResponse.json(
      { success: false, error: "Error al obtener el resumen del dashboard" },
      { status: 500 }
    );
  }
}
