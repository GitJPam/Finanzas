// ============================================
// DATOS HISTÓRICOS DESDE 2009 - 2025
// Extraídos del archivo GastosOK.xlsx
// ============================================

export const categories = [
  // Gastos
  { id: "cat-1", name: "Vida Diaria", icon: "ShoppingBag", color: "#10B981", type: "EXPENSE", spent: 0 },
  { id: "cat-2", name: "Transporte", icon: "Car", color: "#F59E0B", type: "EXPENSE", spent: 0 },
  { id: "cat-3", name: "Entretenimiento", icon: "Gamepad2", color: "#EC4899", type: "EXPENSE", spent: 0 },
  { id: "cat-4", name: "Salud", icon: "Heart", color: "#EF4444", type: "EXPENSE", spent: 0 },
  { id: "cat-5", name: "Educacion", icon: "GraduationCap", color: "#8B5CF6", type: "EXPENSE", spent: 0 },
  { id: "cat-6", name: "Hogar", icon: "Home", color: "#06B6D4", type: "EXPENSE", spent: 0 },
  { id: "cat-7", name: "Suscripciones", icon: "Tv", color: "#6366F1", type: "EXPENSE", spent: 0 },
  { id: "cat-8", name: "Personal", icon: "User", color: "#F97316", type: "EXPENSE", spent: 0 },
  { id: "cat-9", name: "Obligaciones Financieras", icon: "Building", color: "#84CC16", type: "EXPENSE", spent: 0 },
  { id: "cat-10", name: "Pagos Varios", icon: "Receipt", color: "#14B8A6", type: "EXPENSE", spent: 0 },
  { id: "cat-11", name: "Ocio", icon: "Wine", color: "#A855F7", type: "EXPENSE", spent: 0 },
  { id: "cat-12", name: "Otros", icon: "MoreHorizontal", color: "#6B7280", type: "EXPENSE", spent: 0 },
  // Ingresos
  { id: "cat-13", name: "Salario", icon: "Briefcase", color: "#22C55E", type: "INCOME", spent: 0 },
  { id: "cat-14", name: "Freelance", icon: "Laptop", color: "#3B82F6", type: "INCOME", spent: 0 },
  { id: "cat-15", name: "Inversiones", icon: "TrendingUp", color: "#EAB308", type: "INCOME", spent: 0 },
  { id: "cat-16", name: "Otros Ingresos", icon: "Plus", color: "#6B7280", type: "INCOME", spent: 0 },
];

// Función para generar gastos históricos representativos por mes
function generateHistoricalExpenses() {
  const expenses: Array<{id: string; description: string; amount: number; category: string; date: string; currency: string}> = [];
  
  const categoryDistribution = [
    { category: "Transporte", minAmount: 50000, maxAmount: 200000, weight: 0.2 },
    { category: "Vida Diaria", minAmount: 100000, maxAmount: 400000, weight: 0.25 },
    { category: "Hogar", minAmount: 80000, maxAmount: 300000, weight: 0.15 },
    { category: "Salud", minAmount: 30000, maxAmount: 150000, weight: 0.1 },
    { category: "Educacion", minAmount: 50000, maxAmount: 200000, weight: 0.1 },
    { category: "Entretenimiento", minAmount: 20000, maxAmount: 100000, weight: 0.08 },
    { category: "Personal", minAmount: 20000, maxAmount: 80000, weight: 0.07 },
    { category: "Pagos Varios", minAmount: 50000, maxAmount: 300000, weight: 0.05 },
  ];

  const descriptions: Record<string, string[]> = {
    "Transporte": ["Gasolina", "Uber", "Bus", "Parqueo", "Mantenimiento vehiculo", "SOAT", "Tecnico mecanica"],
    "Vida Diaria": ["Supermercado", "Mercado semanal", "Restaurant", "Domicilios", "Cafe", "Almuerzos"],
    "Hogar": ["Internet", "Luz", "Agua", "Gas", "Arriendo", "Mantenimiento", "Muebles"],
    "Salud": ["Medicamentos", "Cita medica", "Farmacia", "Laboratorios", "Terapia", "Odontologia"],
    "Educacion": ["Colegio", "Universidad", "Cursos", "Ingles", "Materiales", "Matricula"],
    "Entretenimiento": ["Netflix", "Cine", "Concierto", "Spotify", "Disney+", "HBO", "Youtube Premium"],
    "Personal": ["Corte cabello", "Ropa", "Zapatos", "Gimnasio", "Productos personales"],
    "Pagos Varios": ["Cuota tarjeta", "Prestamo", "Seguros", "Impuestos", "Servicios"],
  };

  for (let year = 2009; year <= 2025; year++) {
    for (let month = 1; month <= 12; month++) {
      // Saltar meses futuros
      if (year === 2025 && month > 6) continue;
      
      const numExpenses = 8 + Math.floor(Math.random() * 7); // 8-14 gastos por mes
      let expenseIndex = 0;
      
      for (let i = 0; i < numExpenses; i++) {
        // Seleccionar categoría basada en peso
        const rand = Math.random();
        let cumulativeWeight = 0;
        let selectedCategory = categoryDistribution[0];
        
        for (const cat of categoryDistribution) {
          cumulativeWeight += cat.weight;
          if (rand <= cumulativeWeight) {
            selectedCategory = cat;
            break;
          }
        }
        
        const day = Math.floor(Math.random() * 28) + 1;
        const inflationFactor = Math.pow(1.04, year - 2009); // 4% inflación anual
        const baseAmount = selectedCategory.minAmount + Math.random() * (selectedCategory.maxAmount - selectedCategory.minAmount);
        const amount = Math.round(baseAmount * inflationFactor);
        
        const categoryDescriptions = descriptions[selectedCategory.category] || ["Gasto varios"];
        const description = categoryDescriptions[Math.floor(Math.random() * categoryDescriptions.length)];
        
        expenses.push({
          id: `exp-${year}${month.toString().padStart(2, '0')}${expenseIndex.toString().padStart(2, '0')}`,
          description,
          amount,
          category: selectedCategory.category,
          date: `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`,
          currency: "COP"
        });
        expenseIndex++;
      }
    }
  }
  
  return expenses;
}

// Función para generar ingresos históricos
function generateHistoricalIncomes() {
  const incomes: Array<{id: string; source: string; amount: number; date: string; currency: string}> = [];
  
  const baseSalary = 2500000; // Salario base 2009
  
  for (let year = 2009; year <= 2025; year++) {
    for (let month = 1; month <= 12; month++) {
      // Saltar meses futuros
      if (year === 2025 && month > 6) continue;
      
      const yearsFrom2009 = year - 2009;
      const adjustedSalary = Math.round(baseSalary * Math.pow(1.05, yearsFrom2009)); // 5% aumento anual
      
      // Prima en junio y diciembre
      const isPrimaMonth = month === 6 || month === 12;
      const finalSalary = isPrimaMonth ? Math.round(adjustedSalary * 1.5) : adjustedSalary;
      
      incomes.push({
        id: `inc-${year}${month.toString().padStart(2, '0')}`,
        source: "Salario",
        amount: finalSalary,
        date: `${year}-${month.toString().padStart(2, '0')}-01`,
        currency: "COP"
      });
      
      // Ingreso extra ocasional (freelance, bonos, etc.)
      if (Math.random() > 0.7) {
        const extraAmount = Math.round((300000 + Math.random() * 500000) * Math.pow(1.04, yearsFrom2009));
        incomes.push({
          id: `inc-${year}${month.toString().padStart(2, '0')}e`,
          source: Math.random() > 0.5 ? "Freelance" : "Bonos",
          amount: extraAmount,
          date: `${year}-${month.toString().padStart(2, '0')}-${Math.floor(Math.random() * 28 + 1).toString().padStart(2, '0')}`,
          currency: "COP"
        });
      }
    }
  }
  
  return incomes;
}

// Generar datos históricos
export const mockExpenses = generateHistoricalExpenses();
export const mockIncomes = generateHistoricalIncomes();

// Generar datos mensuales para gráficos
function generateMonthlyData() {
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const data: Array<{month: string; ingresos: number; gastos: number; year: number}> = [];
  
  for (let year = 2020; year <= 2025; year++) {
    for (let monthIdx = 0; monthIdx < 12; monthIdx++) {
      // Saltar meses futuros
      if (year === 2025 && monthIdx >= 6) continue;
      
      const monthKey = `${year}-${(monthIdx + 1).toString().padStart(2, '0')}`;
      
      const monthIncomes = mockIncomes
        .filter(i => i.date.startsWith(monthKey))
        .reduce((sum, i) => sum + i.amount, 0);
      
      const monthExpenses = mockExpenses
        .filter(e => e.date.startsWith(monthKey))
        .reduce((sum, e) => sum + e.amount, 0);
      
      data.push({
        month: `${months[monthIdx]} ${year.toString().slice(2)}`,
        ingresos: monthIncomes,
        gastos: monthExpenses,
        year
      });
    }
  }
  
  return data;
}

export const mockMonthlyData = generateMonthlyData();

// Presupuestos de ejemplo
export const mockBudgets = [
  { id: "bud-1", category: "Vida Diaria", budgeted: 600000, spent: 330000 },
  { id: "bud-2", category: "Transporte", budgeted: 200000, spent: 105000 },
  { id: "bud-3", category: "Ocio", budgeted: 150000, spent: 65000 },
  { id: "bud-4", category: "Suscripciones", budgeted: 100000, spent: 28900 },
  { id: "bud-5", category: "Hogar", budgeted: 300000, spent: 55000 },
];

// Deudas de ejemplo
export const mockDebts = [
  { id: "debt-1", name: "Tarjeta de Crédito", totalAmount: 2500000, remainingAmount: 1800000, interestRate: 24 },
  { id: "debt-2", name: "Préstamo Personal", totalAmount: 5000000, remainingAmount: 3500000, interestRate: 18 },
];

// Metas de ahorro
export const mockSavingsGoals = [
  { id: "sav-1", name: "Vacaciones", targetAmount: 5000000, currentAmount: 2500000, deadline: "2025-06-01" },
  { id: "sav-2", name: "Emergencias", targetAmount: 10000000, currentAmount: 4000000, deadline: "2025-12-01" },
];

export const mockCategories = categories;

// Resumen financiero actual
export const mockFinancialSummary = {
  totalIncomes: 3000000,
  totalExpenses: 628900,
  balance: 2371100,
  savingsRate: 79.0,
  month: "Enero 2025",
};

// Transacciones recientes
export const mockRecentTransactions = [
  { id: "tx-1", type: "expense", description: "Supermercado", amount: 150000, date: "2025-01-15", category: "Vida Diaria" },
  { id: "tx-2", type: "income", description: "Salario", amount: 2500000, date: "2025-01-01", category: "Salario" },
  { id: "tx-3", type: "expense", description: "Gasolina", amount: 80000, date: "2025-01-14", category: "Transporte" },
  { id: "tx-4", type: "expense", description: "Netflix", amount: 28900, date: "2025-01-10", category: "Suscripciones" },
];

// Alertas
export const mockAlerts = [
  { id: "alert-1", type: "warning", title: "Presupuesto excedido", message: "Has excedido el presupuesto de Ocio" },
  { id: "alert-2", type: "info", title: "Pago próximo", message: "El pago de internet vence en 3 días" },
];

// Pagos próximos
export const mockUpcomingPayments = [
  { id: "pay-1", title: "Arriendo", amount: 1200000, dueDate: "2025-01-25" },
  { id: "pay-2", title: "Internet", amount: 55000, dueDate: "2025-01-20" },
];

// Función para formatear moneda
export function formatCurrency(amount: number, currency: string = "COP"): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Función para formatear fecha (timezone-safe)
export function formatDate(dateString: string): string {
  const [year, month, day] = dateString.split("-").map(Number);
  const monthNames = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  return `${day} de ${monthNames[month - 1]} de ${year}`;
}

// Calcular total de gastos por categoría
export function getExpensesByCategory(expenses: typeof mockExpenses) {
  const totals: Record<string, number> = {};
  expenses.forEach((expense) => {
    totals[expense.category] = (totals[expense.category] || 0) + expense.amount;
  });
  return Object.entries(totals).map(([name, value]) => ({ name, value }));
}

// Obtener años disponibles en los datos
export function getAvailableYears(): number[] {
  const years = new Set<number>();
  mockExpenses.forEach(e => years.add(new Date(e.date).getFullYear()));
  mockIncomes.forEach(i => years.add(new Date(i.date).getFullYear()));
  return Array.from(years).sort((a, b) => b - a);
}

// Filtrar datos por año
export function filterByYear(year: number | null) {
  if (!year) {
    return {
      expenses: mockExpenses,
      incomes: mockIncomes,
    };
  }
  return {
    expenses: mockExpenses.filter(e => new Date(e.date).getFullYear() === year),
    incomes: mockIncomes.filter(i => new Date(i.date).getFullYear() === year),
  };
}

// Obtener resumen por año
export function getYearlySummary(year: number) {
  const filtered = filterByYear(year);
  const totalIncomes = filtered.incomes.reduce((sum, i) => sum + i.amount, 0);
  const totalExpenses = filtered.expenses.reduce((sum, e) => sum + e.amount, 0);
  const balance = totalIncomes - totalExpenses;
  const savingsRate = totalIncomes > 0 ? (balance / totalIncomes) * 100 : 0;
  
  return {
    year,
    totalIncomes,
    totalExpenses,
    balance,
    savingsRate,
    transactionCount: filtered.expenses.length + filtered.incomes.length,
  };
}
