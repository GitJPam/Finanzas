import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { CategoryType } from "@prisma/client"
import { z } from "zod"

// Schema de validación para actualizar categoría
const updateCategorySchema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(50, "El nombre no puede exceder 50 caracteres").optional(),
  icon: z.string().optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Color inválido").optional(),
  type: z.enum(["INCOME", "EXPENSE", "BOTH"]).optional(),
  isActive: z.boolean().optional(),
})

// GET /api/categories/[id] - Obtener categoría específica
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

    const category = await db.category.findFirst({
      where: {
        id,
        OR: [
          { userId: null },
          { userId: session.user.id },
        ],
      },
    })

    if (!category) {
      return NextResponse.json(
        { success: false, error: "Categoría no encontrada" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: category,
    })
  } catch (error) {
    console.error("Error obteniendo categoría:", error)
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// PATCH /api/categories/[id] - Actualizar categoría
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

    // Verificar que la categoría existe y pertenece al usuario
    const existingCategory = await db.category.findFirst({
      where: {
        id,
        userId: session.user.id, // Solo categorías del usuario, no globales
      },
    })

    if (!existingCategory) {
      return NextResponse.json(
        { success: false, error: "Categoría no encontrada o no tienes permisos para editarla" },
        { status: 404 }
      )
    }

    const body = await request.json()
    const validatedData = updateCategorySchema.parse(body)

    // Si se cambia el nombre, verificar que no exista otra con el mismo nombre
    if (validatedData.name && validatedData.name !== existingCategory.name) {
      const duplicateCategory = await db.category.findFirst({
        where: {
          name: validatedData.name,
          OR: [
            { userId: session.user.id },
            { userId: null },
          ],
          NOT: { id },
        },
      })

      if (duplicateCategory) {
        return NextResponse.json(
          { success: false, error: "Ya existe una categoría con este nombre" },
          { status: 400 }
        )
      }
    }

    const category = await db.category.update({
      where: { id },
      data: {
        ...validatedData,
        type: validatedData.type as CategoryType | undefined,
      },
    })

    return NextResponse.json({
      success: true,
      data: category,
      message: "Categoría actualizada exitosamente",
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Datos inválidos", details: error.issues },
        { status: 400 }
      )
    }
    console.error("Error actualizando categoría:", error)
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// DELETE /api/categories/[id] - Eliminar categoría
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

    // Verificar que la categoría existe y pertenece al usuario
    const existingCategory = await db.category.findFirst({
      where: {
        id,
        userId: session.user.id, // Solo categorías del usuario
      },
      include: {
        _count: {
          select: { expenses: true },
        },
      },
    })

    if (!existingCategory) {
      return NextResponse.json(
        { success: false, error: "Categoría no encontrada o no tienes permisos para eliminarla" },
        { status: 404 }
      )
    }

    // Verificar si tiene gastos asociados
    if (existingCategory._count.expenses > 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: `No se puede eliminar la categoría porque tiene ${existingCategory._count.expenses} gastos asociados` 
        },
        { status: 400 }
      )
    }

    await db.category.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      message: "Categoría eliminada exitosamente",
    })
  } catch (error) {
    console.error("Error eliminando categoría:", error)
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
