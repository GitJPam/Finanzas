import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import bcrypt from "bcrypt"
import { z } from "zod"
import { Role } from "@prisma/client"

// Registro de intentos por IP (rate limiting en memoria — simple pero efectivo para SQLite/single-instance)
const registrationAttempts = new Map<string, { count: number; resetAt: number }>()
const RATE_LIMIT_MAX = 5       // máximo 5 registros
const RATE_LIMIT_WINDOW = 60 * 60 * 1000 // por hora

function getRateLimitInfo(ip: string) {
  const now = Date.now()
  const entry = registrationAttempts.get(ip)
  if (!entry || now > entry.resetAt) {
    return { count: 0, resetAt: now + RATE_LIMIT_WINDOW }
  }
  return entry
}

const registerSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .regex(/[A-Z]/, "La contraseña debe incluir al menos una mayúscula")
    .regex(/[0-9]/, "La contraseña debe incluir al menos un número"),
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
})

export async function POST(request: NextRequest) {
  try {
    // Rate limiting por IP
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      request.headers.get("x-real-ip") ??
      "unknown"

    const limit = getRateLimitInfo(ip)
    if (limit.count >= RATE_LIMIT_MAX) {
      return NextResponse.json(
        { success: false, error: "Demasiados intentos de registro. Intenta de nuevo en 1 hora." },
        { status: 429 }
      )
    }
    registrationAttempts.set(ip, { count: limit.count + 1, resetAt: limit.resetAt })

    const body = await request.json()

    // Validar datos de entrada
    const validationResult = registerSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: validationResult.error.issues[0]?.message || "Datos inválidos",
        },
        { status: 400 }
      )
    }

    const { email, password, name } = validationResult.data

    // Verificar si el usuario ya existe
    const existingUser = await db.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          error: "El email ya está registrado",
        },
        { status: 400 }
      )
    }

    // Hashear la contraseña
    const hashedPassword = await bcrypt.hash(password, 12)

    // Crear el usuario
    const user = await db.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: Role.USER,
        currency: "COP",
        locale: "es",
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        currency: true,
        locale: true,
        createdAt: true,
      },
    })

    return NextResponse.json({
      success: true,
      data: user,
    })
  } catch (error) {
    console.error("Error en registro:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
      },
      { status: 500 }
    )
  }
}
