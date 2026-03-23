import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import bcrypt from "bcrypt"
import { z } from "zod"
import { v4 as uuidv4 } from "uuid"

const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "La contraseña es requerida"),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validar datos de entrada
    const validationResult = loginSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: validationResult.error.issues[0]?.message || "Datos inválidos",
        },
        { status: 400 }
      )
    }

    const { email, password } = validationResult.data

    // Buscar el usuario
    const user = await db.user.findUnique({
      where: { email },
    })

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "Credenciales inválidas",
        },
        { status: 401 }
      )
    }

    // Verificar si el usuario está activo
    if (!user.isActive) {
      return NextResponse.json(
        {
          success: false,
          error: "La cuenta está desactivada",
        },
        { status: 401 }
      )
    }

    // Verificar contraseña
    const passwordMatch = await bcrypt.compare(password, user.password)

    if (!passwordMatch) {
      return NextResponse.json(
        {
          success: false,
          error: "Credenciales inválidas",
        },
        { status: 401 }
      )
    }

    // Crear sesión
    const token = uuidv4()
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 30) // 30 días

    await db.session.create({
      data: {
        userId: user.id,
        token,
        expiresAt,
      },
    })

    // Crear o actualizar cuenta
    const existingAccount = await db.account.findFirst({
      where: {
        userId: user.id,
        providerType: "credentials",
      },
    })

    if (existingAccount) {
      await db.account.update({
        where: { id: existingAccount.id },
        data: {},
      })
    } else {
      await db.account.create({
        data: {
          userId: user.id,
          providerType: "credentials",
          providerAccountId: user.id,
        },
      })
    }

    return NextResponse.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        currency: user.currency,
        locale: user.locale,
        token,
      },
    })
  } catch (error) {
    console.error("Error en login:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
      },
      { status: 500 }
    )
  }
}
