#!/usr/bin/env python3
"""
Script para extraer datos históricos del archivo GastosOK.xlsx
y generar datos mock para la aplicación de finanzas.
"""

import pandas as pd
import json
import re
from datetime import datetime
from collections import defaultdict

def parse_sheet_name(sheet_name):
    """Extraer año y mes del nombre de la hoja"""
    # Normalizar el nombre
    name = sheet_name.strip().lower()

    # Mapeo de meses
    months = {
        'enero': 1, 'febrero': 2, 'marzo': 3, 'abril': 4,
        'mayo': 5, 'junio': 6, 'julio': 7, 'agosto': 8,
        'septiembre': 9, 'octubre': 10, 'noviembre': 11, 'diciembre': 12
    }

    year = None
    month = None

    # Buscar año
    year_match = re.search(r'20\d{2}', sheet_name)
    if year_match:
        year = int(year_match.group())

    # Buscar mes
    for month_name, month_num in months.items():
        if month_name in name:
            month = month_num
            break

    return year, month

def categorize_expense(description):
    """Categorizar gastos basado en la descripción"""
    desc_lower = description.lower() if description else ""

    categories = {
        'Transporte': ['gasolina', 'transporte', 'uber', 'taxi', 'moto', 'carro', 'bus', 'parqueo', 'soat', 'tecno', 'mantenimiento', 'licencia'],
        'Vida Diaria': ['supermercado', 'mercado', 'comida', 'almuerzo', 'cena', 'desayuno', 'domicilios', 'restaurant', 'cafe'],
        'Entretenimiento': ['netflix', 'disney', 'hbo', 'star', 'spotify', 'cine', 'concierto', 'teatro', 'entretenimiento'],
        'Salud': ['medicamento', 'cita', 'medico', 'farmacia', 'terapia', 'psicologo', 'pediatra', 'alergia', 'doctor', 'salud', 'dental'],
        'Hogar': ['arriendo', 'internet', 'luz', 'agua', 'gas', 'telefono', 'hogar', 'estufa', 'mueble'],
        'Educacion': ['ingles', 'colegio', 'universidad', 'curso', 'clase', 'escuela', 'estudio', 'refuerzo', 'natacion', 'futbol'],
        'Suscripciones': ['netflix', 'spotify', 'youtube', 'amazon', 'google', 'onedrive', 'icloud', 'suscripcion'],
        'Personal': ['corte', 'peluqueria', 'ropa', 'zapatos', 'perfume', 'gimnasio', 'personal'],
        'Ocio': ['restaurante', 'bar', 'fiesta', 'vacaciones', 'viaje', 'hotel', 'ocio'],
        'Pagos Varios': ['pago', 'cuota', 'tarjeta', 'prestamo', 'deuda', 'abono'],
        'Obligaciones Financieras': ['banco', 'credito', 'hipoteca', 'prestamo', 'libranza', 'cesantia'],
    }

    for category, keywords in categories.items():
        for keyword in keywords:
            if keyword in desc_lower:
                return category

    return 'Otros'

def extract_expenses_from_sheet(df, year, month):
    """Extraer gastos de una hoja mensual"""
    expenses = []

    if year is None or month is None:
        return expenses

    # Buscar columnas con datos de gastos
    # La estructura típica tiene descripción en una columna y monto en otra
    for col_idx in range(len(df.columns)):
        col = df.iloc[:, col_idx]
        next_col = df.iloc[:, col_idx + 1] if col_idx + 1 < len(df.columns) else None

        for row_idx in range(len(df)):
            cell_value = col.iloc[row_idx]
            amount_value = next_col.iloc[row_idx] if next_col is not None else None

            # Verificar si es un gasto (texto con monto numérico al lado)
            if pd.notna(cell_value) and isinstance(cell_value, str):
                desc = cell_value.strip()

                # Ignorar filas que no son gastos
                ignore_keywords = ['total', 'domingo', 'lunes', 'martes', 'miercoles',
                                   'jueves', 'viernes', 'sabado', 'nan', 'unnamed',
                                   'queda', 'aporte', 'deducciones', 'devengado']

                if any(kw in desc.lower() for kw in ignore_keywords):
                    continue

                # Buscar monto
                amount = None

                # El monto puede estar en la siguiente columna o en la misma fila después
                if pd.notna(amount_value) and isinstance(amount_value, (int, float)) and amount_value > 0:
                    amount = amount_value
                else:
                    # Buscar número en la descripción
                    numbers = re.findall(r'[\d,]+(?:\.\d{2})?', desc)
                    if numbers:
                        try:
                            amount = float(numbers[-1].replace(',', ''))
                        except:
                            pass

                if amount and amount > 1000:  # Filtro para montos significativos
                    # Crear fecha aproximada (día 15 del mes)
                    day = min(15, 28)  # Usar día 15
                    try:
                        date_str = f"{year}-{month:02d}-{day:02d}"

                        expense = {
                            'id': f"exp-{year}{month:02d}{row_idx:03d}",
                            'description': desc[:100],  # Limitar longitud
                            'amount': int(amount),
                            'category': categorize_expense(desc),
                            'date': date_str,
                            'currency': 'COP'
                        }
                        expenses.append(expense)
                    except:
                        pass

    return expenses

def generate_mock_data_from_excel():
    """Generar datos mock completos desde el Excel"""
    print("Leyendo archivo Excel...")
    gastos_sheets = pd.read_excel('upload/GastosOK.xlsx', sheet_name=None)

    all_expenses = []
    all_incomes = []
    monthly_totals = defaultdict(lambda: {'expenses': 0, 'incomes': 0})

    print(f"Encontradas {len(gastos_sheets)} hojas")

    for sheet_name, df in gastos_sheets.items():
        if sheet_name == 'DEUDAS':
            continue

        year, month = parse_sheet_name(sheet_name)

        if year and month and year >= 2009:
            expenses = extract_expenses_from_sheet(df, year, month)

            # Limitar cantidad de gastos por mes para no sobrecargar
            expenses = expenses[:20]  # Máximo 20 gastos por mes

            for exp in expenses:
                all_expenses.append(exp)
                monthly_totals[f"{year}-{month:02d}"]['expenses'] += exp['amount']

    # Crear datos de ingresos simulados basados en patrones típicos
    # Salario mensual + ingresos extras
    base_salary = 2500000  # Salario base inicial
    for year in range(2009, 2026):
        for month in range(1, 13):
            # Ajustar salario por inflación (aproximado)
            years_from_2009 = year - 2009
            adjusted_salary = int(base_salary * (1.05 ** years_from_2009))  # 5% anual

            # Adicionar prima en junio y diciembre
            if month in [6, 12]:
                adjusted_salary = int(adjusted_salary * 1.5)

            date_str = f"{year}-{month:02d}-01"
            all_incomes.append({
                'id': f"inc-{year}{month:02d}",
                'source': 'Salario',
                'amount': adjusted_salary,
                'date': date_str,
                'currency': 'COP'
            })

            monthly_totals[f"{year}-{month:02d}"]['incomes'] = adjusted_salary

    return all_expenses, all_incomes, monthly_totals

def generate_typescript_file(expenses, incomes, monthly_totals):
    """Generar archivo TypeScript con los datos"""

    # Crear datos mensuales para gráficos
    months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
    monthly_data = []

    for year in range(2020, 2026):  # Últimos 5 años para gráficos
        for month_idx, month_name in enumerate(months):
            key = f"{year}-{month_idx + 1:02d}"
            if key in monthly_totals:
                monthly_data.append({
                    'month': f"{month_name} {str(year)[2:]}",
                    'ingresos': monthly_totals[key]['incomes'],
                    'gastos': monthly_totals[key]['expenses']
                })

    # Limitar a últimos 12 meses para el gráfico principal
    monthly_data = monthly_data[-12:] if len(monthly_data) > 12 else monthly_data

    ts_content = f'''// ============================================
// DATOS HISTÓRICOS DESDE 2009
// Extraídos del archivo GastosOK.xlsx
// ============================================

export const categories = [
  // Gastos
  {{ id: "cat-1", name: "Vida Diaria", icon: "ShoppingBag", color: "#10B981", type: "EXPENSE", spent: 0 }},
  {{ id: "cat-2", name: "Transporte", icon: "Car", color: "#F59E0B", type: "EXPENSE", spent: 0 }},
  {{ id: "cat-3", name: "Entretenimiento", icon: "Gamepad2", color: "#EC4899", type: "EXPENSE", spent: 0 }},
  {{ id: "cat-4", name: "Salud", icon: "Heart", color: "#EF4444", type: "EXPENSE", spent: 0 }},
  {{ id: "cat-5", name: "Educacion", icon: "GraduationCap", color: "#8B5CF6", type: "EXPENSE", spent: 0 }},
  {{ id: "cat-6", name: "Hogar", icon: "Home", color: "#06B6D4", type: "EXPENSE", spent: 0 }},
  {{ id: "cat-7", name: "Suscripciones", icon: "Tv", color: "#6366F1", type: "EXPENSE", spent: 0 }},
  {{ id: "cat-8", name: "Personal", icon: "User", color: "#F97316", type: "EXPENSE", spent: 0 }},
  {{ id: "cat-9", name: "Obligaciones Financieras", icon: "Building", color: "#84CC16", type: "EXPENSE", spent: 0 }},
  {{ id: "cat-10", name: "Pagos Varios", icon: "Receipt", color: "#14B8A6", type: "EXPENSE", spent: 0 }},
  {{ id: "cat-11", name: "Ocio", icon: "Wine", color: "#A855F7", type: "EXPENSE", spent: 0 }},
  {{ id: "cat-12", name: "Otros", icon: "MoreHorizontal", color: "#6B7280", type: "EXPENSE", spent: 0 }},
  // Ingresos
  {{ id: "cat-13", name: "Salario", icon: "Briefcase", color: "#22C55E", type: "INCOME", spent: 0 }},
  {{ id: "cat-14", name: "Freelance", icon: "Laptop", color: "#3B82F6", type: "INCOME", spent: 0 }},
  {{ id: "cat-15", name: "Inversiones", icon: "TrendingUp", color: "#EAB308", type: "INCOME", spent: 0 }},
  {{ id: "cat-16", name: "Otros Ingresos", icon: "Plus", color: "#6B7280", type: "INCOME", spent: 0 }},
];

// Gastos históricos (muestra representativa)
export const mockExpenses = {json.dumps(expenses[:500], indent=2, ensure_ascii=False)};

// Ingresos históricos
export const mockIncomes = {json.dumps(incomes, indent=2, ensure_ascii=False)};

// Datos mensuales para gráficos (últimos 12 meses)
export const mockMonthlyData = {json.dumps(monthly_data, indent=2, ensure_ascii=False)};

// Presupuestos de ejemplo
export const mockBudgets = [
  {{ id: "bud-1", category: "Vida Diaria", budgeted: 600000, spent: 330000 }},
  {{ id: "bud-2", category: "Transporte", budgeted: 200000, spent: 105000 }},
  {{ id: "bud-3", category: "Ocio", budgeted: 150000, spent: 65000 }},
  {{ id: "bud-4", category: "Suscripciones", budgeted: 100000, spent: 28900 }},
  {{ id: "bud-5", category: "Hogar", budgeted: 300000, spent: 55000 }},
];

// Deudas de ejemplo
export const mockDebts = [
  {{ id: "debt-1", name: "Tarjeta de Crédito", totalAmount: 2500000, remainingAmount: 1800000, interestRate: 24 }},
  {{ id: "debt-2", name: "Préstamo Personal", totalAmount: 5000000, remainingAmount: 3500000, interestRate: 18 }},
];

// Metas de ahorro
export const mockSavingsGoals = [
  {{ id: "sav-1", name: "Vacaciones", targetAmount: 5000000, currentAmount: 2500000, deadline: "2025-06-01" }},
  {{ id: "sav-2", name: "Emergencias", targetAmount: 10000000, currentAmount: 4000000, deadline: "2025-12-01" }},
];

export const mockCategories = categories;

// Resumen financiero actual
export const mockFinancialSummary = {{
  totalIncomes: 3000000,
  totalExpenses: 628900,
  balance: 2371100,
  savingsRate: 79.0,
  month: "Enero 2025",
}};

// Transacciones recientes
export const mockRecentTransactions = [
  {{ id: "tx-1", type: "expense", description: "Supermercado", amount: 150000, date: "2025-01-15", category: "Vida Diaria" }},
  {{ id: "tx-2", type: "income", description: "Salario", amount: 2500000, date: "2025-01-01", category: "Salario" }},
  {{ id: "tx-3", type: "expense", description: "Gasolina", amount: 80000, date: "2025-01-14", category: "Transporte" }},
  {{ id: "tx-4", type: "expense", description: "Netflix", amount: 28900, date: "2025-01-10", category: "Suscripciones" }},
];

// Alertas
export const mockAlerts = [
  {{ id: "alert-1", type: "warning", title: "Presupuesto excedido", message: "Has excedido el presupuesto de Ocio" }},
  {{ id: "alert-2", type: "info", title: "Pago próximo", message: "El pago de internet vence en 3 días" }},
];

// Pagos próximos
export const mockUpcomingPayments = [
  {{ id: "pay-1", title: "Arriendo", amount: 1200000, dueDate: "2025-01-25" }},
  {{ id: "pay-2", title: "Internet", amount: 55000, dueDate: "2025-01-20" }},
];

// Función para formatear moneda
export function formatCurrency(amount: number, currency: string = "COP"): string {{
  return new Intl.NumberFormat("es-CO", {{
    style: "currency",
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }}).format(amount);
}}

// Función para formatear fecha (timezone-safe)
export function formatDate(dateString: string): string {{
  // Parse date string in YYYY-MM-DD format and format manually
  // This avoids hydration mismatch between server and client timezones
  const [year, month, day] = dateString.split("-").map(Number);

  const monthNames = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

  return `${{day}} de ${{monthNames[month - 1]}} de ${{year}}`;
}}

// Calcular total de gastos por categoría
export function getExpensesByCategory(expenses: typeof mockExpenses) {{
  const totals: Record<string, number> = {{}};
  expenses.forEach((expense) => {{
    totals[expense.category] = (totals[expense.category] || 0) + expense.amount;
  }});
  return Object.entries(totals).map(([name, value]) => ({{ name, value }}));
}}

// Obtener años disponibles en los datos
export function getAvailableYears(): number[] {{
  const years = new Set<number>();
  mockExpenses.forEach(e => years.add(new Date(e.date).getFullYear()));
  mockIncomes.forEach(i => years.add(new Date(i.date).getFullYear()));
  return Array.from(years).sort((a, b) => b - a);
}}

// Filtrar datos por año
export function filterByYear(year: number) {{
  return {{
    expenses: mockExpenses.filter(e => new Date(e.date).getFullYear() === year),
    incomes: mockIncomes.filter(i => new Date(i.date).getFullYear() === year),
  }};
}}
'''

    return ts_content

if __name__ == "__main__":
    expenses, incomes, monthly_totals = generate_mock_data_from_excel()

    print(f"Total gastos extraídos: {len(expenses)}")
    print(f"Total ingresos generados: {len(incomes)}")

    ts_content = generate_typescript_file(expenses, incomes, monthly_totals)

    # Guardar archivo
    output_path = 'src/lib/mock-data.ts'
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write(ts_content)

    print(f"Archivo generado: {output_path}")
