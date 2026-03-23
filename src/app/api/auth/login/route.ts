// ============================================
// AUTENTICACIÓN — Solo NextAuth
// ============================================
// El login de la aplicación se maneja exclusivamente a través de NextAuth
// en /api/auth/[...nextauth]. Este endpoint mantiene compatibilidad con
// clientes que hacen POST directo, validando credenciales sin crear sesiones manuales.
//
// Para iniciar sesión desde el cliente, usar:
//   signIn("credentials", { email, password }) — de next-auth/react

import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import bcrypt from "bcrypt"
import { z } from "zod"

const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "La contraseña es requerida"),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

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

    const user = await db.user.findUnique({ where: { email } })

    if (!user || !user.isActive) {
      return NextResponse.json(
        { success: false, error: "Credenciales inválidas" },
        { status: 401 }
      )
    }

    const passwordMatch = await bcrypt.compare(password, user.password)
    if (!passwordMatch) {
      return NextResponse.json(
        { success: false, error: "Credenciales inválidas" },
        { status: 401 }
      )
    }

    // NO se crean sesiones manuales — NextAuth gestiona el JWT.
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
      },
    })
  } catch (error) {
    console.error("Error en login:", error)
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
