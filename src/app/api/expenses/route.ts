import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { z } from "zod"

// Schema de validación para crear gasto
const createExpenseSchema = z.object({
  amount: z.number().positive("El monto debe ser positivo"),
  currency: z.string().default("COP"),
  categoryId: z.string().min(1, "La categoría es requerida"),
  description: z.string().optional(),
  date: z.string().transform((val) => new Date(val)),
  isRecurring: z.boolean().default(false),
  recurrencePattern: z.enum(["daily", "weekly", "monthly", "yearly"]).optional(),
  location: z.string().optional(),
  notes: z.string().optional(),
})

// GET /api/expenses - Listar gastos del usuario
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "No autorizado" },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    
    // Paginación
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "10")
    const skip = (page - 1) * limit

    // Filtros
    const fechaInicio = searchParams.get("fechaInicio")
    const fechaFin = searchParams.get("fechaFin")
    const categoria = searchParams.get("categoria")
    const montoMin = searchParams.get("montoMin")
    const montoMax = searchParams.get("montoMax")
    const search = searchParams.get("search")

    // Construir filtros
    const where: Record<string, unknown> = {
      userId: session.user.id,
    }

    // Filtro por rango de fechas
    if (fechaInicio || fechaFin) {
      where.date = {}
      if (fechaInicio) {
        (where.date as Record<string, unknown>).gte = new Date(fechaInicio)
      }
      if (fechaFin) {
        (where.date as Record<string, unknown>).lte = new Date(fechaFin)
      }
    }

    // Filtro por categoría
    if (categoria) {
      where.categoryId = categoria
    }

    // Filtro por rango de montos
    if (montoMin || montoMax) {
      where.amountBase = {}
      if (montoMin) {
        (where.amountBase as Record<string, unknown>).gte = parseFloat(montoMin)
      }
      if (montoMax) {
        (where.amountBase as Record<string, unknown>).lte = parseFloat(montoMax)
      }
    }

    // Búsqueda por descripción
    if (search) {
      where.OR = [
        { description: { contains: search, mode: "insensitive" } },
        { notes: { contains: search, mode: "insensitive" } },
      ]
    }

    // Obtener gastos, total y estadísticas en una sola transacción (consistencia garantizada)
    const [expenses, total, stats] = await db.$transaction([
      db.expense.findMany({
        where,
        include: {
          category: {
            select: {
              id: true,
              name: true,
              icon: true,
              color: true,
            },
          },
        },
        skip,
        take: limit,
        orderBy: { date: "desc" },
      }),
      db.expense.count({ where }),
      db.expense.aggregate({
        where,
        _sum: { amountBase: true },
        _min: { amountBase: true },
        _max: { amountBase: true },
        _avg: { amountBase: true },
      }),
    ])

    return NextResponse.json({
      success: true,
      data: {
        expenses,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
        stats: {
          total: stats._sum.amountBase || 0,
          min: stats._min.amountBase || 0,
          max: stats._max.amountBase || 0,
          avg: stats._avg.amountBase || 0,
        },
      },
    })
  } catch (error) {
    console.error("Error listando gastos:", error)
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// POST /api/expenses - Crear nuevo gasto
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "No autorizado" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = createExpenseSchema.parse(body)

    // Verificar que la categoría existe
    const category = await db.category.findFirst({
      where: {
        id: validatedData.categoryId,
        OR: [
          { userId: null }, // Categoría global
          { userId: session.user.id }, // Categoría del usuario
        ],
      },
    })

    if (!category) {
      return NextResponse.json(
        { success: false, error: "Categoría no encontrada" },
        { status: 400 }
      )
    }

    // Obtener moneda del usuario
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { currency: true },
    })

    const userCurrency = user?.currency || "COP"
    const expenseCurrency = validatedData.currency || userCurrency

    // Conversión de moneda usando tasas almacenadas en la BD
    let amountBase = validatedData.amount
    if (expenseCurrency !== userCurrency) {
      const rateRecord = await db.exchangeRate.findFirst({
        where: { fromCurrency: expenseCurrency, toCurrency: userCurrency },
        orderBy: { date: "desc" },
      })
      if (rateRecord) {
        amountBase = validatedData.amount * rateRecord.rate
      } else {
        // Si no hay tasa registrada, guardar el monto tal cual y marcar como pendiente
        console.warn(`Sin tasa de cambio de ${expenseCurrency} a ${userCurrency}. Guardando monto original.`)
      }
    }

    const expense = await db.expense.create({
      data: {
        userId: session.user.id,
        categoryId: validatedData.categoryId,
        amount: validatedData.amount,
        currency: expenseCurrency,
        amountBase,
        description: validatedData.description,
        date: validatedData.date,
        isRecurring: validatedData.isRecurring,
        recurrencePattern: validatedData.recurrencePattern,
        location: validatedData.location,
        notes: validatedData.notes,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            icon: true,
            color: true,
          },
        },
      },
    })

    return NextResponse.json({
      success: true,
      data: expense,
      message: "Gasto creado exitosamente",
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Datos inválidos", details: error.issues },
        { status: 400 }
      )
    }
    console.error("Error creando gasto:", error)
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
