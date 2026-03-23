import { db } from '@/lib/db'
import { CategoryType } from '@prisma/client'

// Categorías de gastos por defecto
const defaultExpenseCategories = [
  {
    name: 'Vida Diaria',
    icon: 'ShoppingBag',
    color: '#10B981',
    description: 'Comida, supermercado, compras del día a día',
  },
  {
    name: 'Transporte',
    icon: 'Car',
    color: '#F59E0B',
    description: 'Gasolina, bus, taxi, transporte público',
  },
  {
    name: 'Entretenimiento',
    icon: 'Gamepad2',
    color: '#EC4899',
    description: 'Cine, juegos, actividades recreativas',
  },
  {
    name: 'Salud',
    icon: 'Heart',
    color: '#EF4444',
    description: 'Medicinas, doctor, consultas médicas',
  },
  {
    name: 'Vacaciones',
    icon: 'Plane',
    color: '#8B5CF6',
    description: 'Viajes, turismo, hospedaje',
  },
  {
    name: 'Ocio',
    icon: 'Wine',
    color: '#06B6D4',
    description: 'Restaurantes, bares, salidas',
  },
  {
    name: 'Suscripciones',
    icon: 'Tv',
    color: '#6366F1',
    description: 'Netflix, Spotify, servicios de streaming',
  },
  {
    name: 'Personal',
    icon: 'User',
    color: '#F97316',
    description: 'Ropa, cuidado personal, accesorios',
  },
  {
    name: 'Obligaciones Financieras',
    icon: 'Building',
    color: '#84CC16',
    description: 'Préstamos, créditos, deudas',
  },
  {
    name: 'Pagos Varios',
    icon: 'Receipt',
    color: '#14B8A6',
    description: 'Servicios públicos, facturas varias',
  },
  {
    name: 'Hogar',
    icon: 'Home',
    color: '#A855F7',
    description: 'Alquiler, muebles, mantenimiento',
  },
]

// Categorías de ingresos por defecto
const defaultIncomeCategories = [
  {
    name: 'Salario',
    icon: 'Briefcase',
    color: '#22C55E',
    description: 'Ingresos por empleo formal',
  },
  {
    name: 'Freelance',
    icon: 'Laptop',
    color: '#3B82F6',
    description: 'Trabajos independientes, proyectos',
  },
  {
    name: 'Inversiones',
    icon: 'TrendingUp',
    color: '#EAB308',
    description: 'Dividendos, intereses, rendimientos',
  },
  {
    name: 'Otros',
    icon: 'Plus',
    color: '#6B7280',
    description: 'Otros tipos de ingresos',
  },
]

export async function seedDefaultCategories() {
  console.log('Seeding default categories...')

  // Crear categorías de gastos
  for (const category of defaultExpenseCategories) {
    await db.category.upsert({
      where: {
        id: `expense-${category.name.toLowerCase().replace(/\s+/g, '-')}`,
      },
      update: {
        name: category.name,
        icon: category.icon,
        color: category.color,
        type: CategoryType.EXPENSE,
        isDefault: true,
        isActive: true,
      },
      create: {
        id: `expense-${category.name.toLowerCase().replace(/\s+/g, '-')}`,
        name: category.name,
        icon: category.icon,
        color: category.color,
        type: CategoryType.EXPENSE,
        isDefault: true,
        isActive: true,
        userId: null, // Categoría global del sistema
      },
    })
  }

  // Crear categorías de ingresos
  for (const category of defaultIncomeCategories) {
    await db.category.upsert({
      where: {
        id: `income-${category.name.toLowerCase().replace(/\s+/g, '-')}`,
      },
      update: {
        name: category.name,
        icon: category.icon,
        color: category.color,
        type: CategoryType.INCOME,
        isDefault: true,
        isActive: true,
      },
      create: {
        id: `income-${category.name.toLowerCase().replace(/\s+/g, '-')}`,
        name: category.name,
        icon: category.icon,
        color: category.color,
        type: CategoryType.INCOME,
        isDefault: true,
        isActive: true,
        userId: null, // Categoría global del sistema
      },
    })
  }

  console.log('Default categories seeded successfully!')
}

// Función para verificar si ya existen categorías por defecto
export async function hasDefaultCategories(): Promise<boolean> {
  const count = await db.category.count({
    where: {
      isDefault: true,
    },
  })
  return count > 0
}

// Función para obtener todas las categorías por defecto
export const getDefaultCategories = () => ({
  expense: defaultExpenseCategories,
  income: defaultIncomeCategories,
})
