import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { CategoryType } from "@prisma/client"
import { z } from "zod"
import { seedDefaultCategories, hasDefaultCategories } from "@/lib/seed-categories"

// Schema de validación para crear categoría
const createCategorySchema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(50, "El nombre no puede exceder 50 caracteres"),
  icon: z.string().default("Tag"),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Color inválido").default("#6B7280"),
  type: z.enum(["INCOME", "EXPENSE", "BOTH"]).default("EXPENSE"),
})

// GET /api/categories - Listar categorías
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
    const type = searchParams.get("type") as CategoryType | null

    // Verificar si existen categorías por defecto, si no, crearlas
    const hasDefaults = await hasDefaultCategories()
    if (!hasDefaults) {
      await seedDefaultCategories()
    }

    // Construir filtros
    const where: Record<string, unknown> = {
      OR: [
        { userId: null }, // Categorías globales
        { userId: session.user.id }, // Categorías del usuario
      ],
      isActive: true,
    }

    if (type && ["INCOME", "EXPENSE", "BOTH"].includes(type)) {
      where.type = type
    }

    const categories = await db.category.findMany({
      where,
      orderBy: [
        { isDefault: "desc" },
        { name: "asc" },
      ],
      select: {
        id: true,
        name: true,
        icon: true,
        color: true,
        type: true,
        isDefault: true,
        userId: true,
        createdAt: true,
        _count: {
          select: {
            expenses: {
              where: { userId: session.user.id },
            },
          },
        },
      },
    })

    // Separar categorías por tipo
    const expenseCategories = categories.filter(
      (c) => c.type === "EXPENSE" || c.type === "BOTH"
    )
    const incomeCategories = categories.filter(
      (c) => c.type === "INCOME" || c.type === "BOTH"
    )

    return NextResponse.json({
      success: true,
      data: {
        categories,
        expenseCategories,
        incomeCategories,
      },
    })
  } catch (error) {
    console.error("Error listando categorías:", error)
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// POST /api/categories - Crear categoría personalizada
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
    const validatedData = createCategorySchema.parse(body)

    // Verificar si ya existe una categoría con el mismo nombre para este usuario
    const existingCategory = await db.category.findFirst({
      where: {
        name: validatedData.name,
        OR: [
          { userId: session.user.id },
          { userId: null },
        ],
      },
    })

    if (existingCategory) {
      return NextResponse.json(
        { success: false, error: "Ya existe una categoría con este nombre" },
        { status: 400 }
      )
    }

    const category = await db.category.create({
      data: {
        userId: session.user.id,
        name: validatedData.name,
        icon: validatedData.icon,
        color: validatedData.color,
        type: validatedData.type as CategoryType,
        isDefault: false,
        isActive: true,
      },
    })

    return NextResponse.json({
      success: true,
      data: category,
      message: "Categoría creada exitosamente",
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Datos inválidos", details: error.issues },
        { status: 400 }
      )
    }
    console.error("Error creando categoría:", error)
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
