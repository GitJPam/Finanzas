import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import bcrypt from "bcrypt"
import { z } from "zod"

// Schema para actualización
const updateUserSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres").optional(),
  email: z.string().email("Email inválido").optional(),
  role: z.enum(["ADMIN", "USER", "VIEWER"]).optional(),
  isActive: z.boolean().optional(),
  currency: z.string().optional(),
  locale: z.string().optional(),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres").optional(),
})

// GET - Obtener un usuario específico
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          error: "No autorizado",
        },
        { status: 403 }
      )
    }

    const { id } = await params

    const user = await db.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatar: true,
        currency: true,
        locale: true,
        isActive: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            expenses: true,
            incomes: true,
            budgets: true,
            debts: true,
            savingsGoals: true,
            familyMembers: true,
            paymentReminders: true,
            alerts: true,
          },
        },
      },
    })

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "Usuario no encontrado",
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: user,
    })
  } catch (error) {
    console.error("Error obteniendo usuario:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
      },
      { status: 500 }
    )
  }
}

// PATCH - Actualizar un usuario
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          error: "No autorizado",
        },
        { status: 403 }
      )
    }

    const { id } = await params
    const body = await request.json()

    // Validar datos
    const validationResult = updateUserSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: validationResult.error.issues[0]?.message || "Datos inválidos",
        },
        { status: 400 }
      )
    }

    const data = validationResult.data

    // Verificar que el usuario existe
    const existingUser = await db.user.findUnique({
      where: { id },
    })

    if (!existingUser) {
      return NextResponse.json(
        {
          success: false,
          error: "Usuario no encontrado",
        },
        { status: 404 }
      )
    }

    // Si se cambia el email, verificar que no exista
    if (data.email && data.email !== existingUser.email) {
      const emailExists = await db.user.findUnique({
        where: { email: data.email },
      })

      if (emailExists) {
        return NextResponse.json(
          {
            success: false,
            error: "El email ya está en uso",
          },
          { status: 400 }
        )
      }
    }

    // Preparar datos de actualización
    const updateData: Record<string, unknown> = { ...data }

    // Si hay contraseña, hashearla
    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, 12)
    } else {
      delete updateData.password
    }

    // Actualizar usuario
    const user = await db.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatar: true,
        currency: true,
        locale: true,
        isActive: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return NextResponse.json({
      success: true,
      data: user,
    })
  } catch (error) {
    console.error("Error actualizando usuario:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
      },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar un usuario
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          error: "No autorizado",
        },
        { status: 403 }
      )
    }

    const { id } = await params

    // No permitir que un admin se elimine a sí mismo
    if (id === session.user.id) {
      return NextResponse.json(
        {
          success: false,
          error: "No puedes eliminarte a ti mismo",
        },
        { status: 400 }
      )
    }

    // Verificar que el usuario existe
    const existingUser = await db.user.findUnique({
      where: { id },
    })

    if (!existingUser) {
      return NextResponse.json(
        {
          success: false,
          error: "Usuario no encontrado",
        },
        { status: 404 }
      )
    }

    // Eliminar usuario (las relaciones se eliminan en cascada)
    await db.user.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      data: { message: "Usuario eliminado correctamente" },
    })
  } catch (error) {
    console.error("Error eliminando usuario:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
      },
      { status: 500 }
    )
  }
}
