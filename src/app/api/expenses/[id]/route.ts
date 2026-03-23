import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { z } from "zod"

// Schema de validación para actualizar gasto
const updateExpenseSchema = z.object({
  amount: z.number().positive("El monto debe ser positivo").optional(),
  currency: z.string().optional(),
  categoryId: z.string().min(1, "La categoría es requerida").optional(),
  description: z.string().optional(),
  date: z.string().transform((val) => new Date(val)).optional(),
  isRecurring: z.boolean().optional(),
  recurrencePattern: z.enum(["daily", "weekly", "monthly", "yearly"]).optional().nullable(),
  location: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
})

// GET /api/expenses/[id] - Obtener gasto específico
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    const { id } = await params

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "No autorizado" },
        { status: 401 }
      )
    }

    const expense = await db.expense.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            icon: true,
            color: true,
            type: true,
          },
        },
      },
    })

    if (!expense) {
      return NextResponse.json(
        { success: false, error: "Gasto no encontrado" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: expense,
    })
  } catch (error) {
    console.error("Error obteniendo gasto:", error)
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// PATCH /api/expenses/[id] - Actualizar gasto
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    const { id } = await params

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "No autorizado" },
        { status: 401 }
      )
    }

    // Verificar que el gasto existe y pertenece al usuario
    const existingExpense = await db.expense.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    })

    if (!existingExpense) {
      return NextResponse.json(
        { success: false, error: "Gasto no encontrado" },
        { status: 404 }
      )
    }

    const body = await request.json()
    const validatedData = updateExpenseSchema.parse(body)

    // Si se cambia la categoría, verificar que existe
    if (validatedData.categoryId) {
      const category = await db.category.findFirst({
        where: {
          id: validatedData.categoryId,
          OR: [
            { userId: null },
            { userId: session.user.id },
          ],
        },
      })

      if (!category) {
        return NextResponse.json(
          { success: false, error: "Categoría no encontrada" },
          { status: 400 }
        )
      }
    }

    // Calcular nuevo amountBase si cambia el monto o moneda
    let amountBase = existingExpense.amountBase
    if (validatedData.amount !== undefined) {
      const user = await db.user.findUnique({
        where: { id: session.user.id },
        select: { currency: true },
      })
      const userCurrency = user?.currency || "COP"
      const expenseCurrency = validatedData.currency || existingExpense.currency

      // TODO: Implementar conversión de moneda real
      if (expenseCurrency !== userCurrency) {
        amountBase = validatedData.amount
      } else {
        amountBase = validatedData.amount
      }
    }

    const expense = await db.expense.update({
      where: { id },
      data: {
        ...validatedData,
        amountBase,
        recurrencePattern: validatedData.recurrencePattern ?? undefined,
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
      message: "Gasto actualizado exitosamente",
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Datos inválidos", details: error.issues },
        { status: 400 }
      )
    }
    console.error("Error actualizando gasto:", error)
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// DELETE /api/expenses/[id] - Eliminar gasto
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    const { id } = await params

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "No autorizado" },
        { status: 401 }
      )
    }

    // Verificar que el gasto existe y pertenece al usuario
    const existingExpense = await db.expense.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    })

    if (!existingExpense) {
      return NextResponse.json(
        { success: false, error: "Gasto no encontrado" },
        { status: 404 }
      )
    }

    await db.expense.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      message: "Gasto eliminado exitosamente",
    })
  } catch (error) {
    console.error("Error eliminando gasto:", error)
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
