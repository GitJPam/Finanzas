# 📚 MANUAL TÉCNICO - FINANZAS APP

## Documentación para Desarrolladores

---

## 📋 TABLA DE CONTENIDOS

1. [Arquitectura del Sistema](#arquitectura-del-sistema)
2. [Tecnologías Utilizadas](#tecnologías-utilizadas)
3. [Estructura del Proyecto](#estructura-del-proyecto)
4. [Base de Datos](#base-de-datos)
5. [API REST](#api-rest)
6. [Componentes Principales](#componentes-principales)
7. [Guía de Instalación](#guía-de-instalación)
8. [Guía de Desarrollo](#guía-de-desarrollo)
9. [Despliegue](#despliegue)
10. [Solución de Problemas](#solución-de-problemas)

---

## 1. ARQUITECTURA DEL SISTEMA

### Visión General

```
┌─────────────────────────────────────────────────────────┐
│                    CLIENTE (Browser)                     │
│  ┌─────────────────────────────────────────────────┐    │
│  │              Next.js App (React)                 │    │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐           │    │
│  │  │Dashboard│ │ Expenses│ │ Settings│ ...       │    │
│  │  └────┬────┘ └────┬────┘ └────┬────┘           │    │
│  └───────┼───────────┼───────────┼────────────────┘    │
└──────────┼───────────┼───────────┼──────────────────────┘
           │           │           │
           ▼           ▼           ▼
┌──────────────────────────────────────────────────────────┐
│                    API ROUTES                            │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐                    │
│  │ /api/   │ │ /api/   │ │ /api/   │                    │
│  │expenses │ │ incomes │ │ budgets │ ...                │
│  └────┬────┘ └────┬────┘ └────┬────┘                    │
└───────┼───────────┼───────────┼─────────────────────────┘
        │           │           │
        ▼           ▼           ▼
┌──────────────────────────────────────────────────────────┐
│                  PRISMA ORM                              │
│  ┌───────────────────────────────────────────────────┐  │
│  │              SQLite Database                       │  │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐            │  │
│  │  │ users   │ │ expenses│ │ budgets │ ...        │  │
│  │  └─────────┘ └─────────┘ └─────────┘            │  │
│  └───────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
```

### Patrones de Diseño

- **Frontend**: Componentes React con estado local y global (Zustand)
- **Backend**: API Routes de Next.js (Serverless Functions)
- **Datos**: Prisma ORM con patrón Repository
- **Estado del Servidor**: TanStack Query para cache y sincronización

---

## 2. TECNOLOGÍAS UTILIZADAS

### Frontend

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| Next.js | 16.1.1 | Framework React |
| React | 19.0.0 | Biblioteca UI |
| TypeScript | 5.x | Tipado estático |
| Tailwind CSS | 4.x | Estilos |
| shadcn/ui | Latest | Componentes UI |
| TanStack Query | 5.82.0 | Estado servidor |
| Zustand | 5.0.6 | Estado global |
| React Hook Form | 7.60.0 | Formularios |
| Zod | 4.0.2 | Validación |
| Recharts | 2.15.4 | Gráficos |
| Framer Motion | 12.23.2 | Animaciones |

### Backend

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| NextAuth.js | 4.24.11 | Autenticación |
| Prisma | 6.11.1 | ORM |
| bcrypt | - | Hash contraseñas |
| SQLite | - | Base de datos |

### Herramientas

| Herramienta | Propósito |
|-------------|-----------|
| Bun | Runtime y gestor de paquetes |
| ESLint | Linting |
| Prettier | Formateo |

---

## 3. ESTRUCTURA DEL PROYECTO

```
my-project/
├── prisma/
│   └── schema.prisma          # Esquema de base de datos
├── public/
│   ├── manifest.json          # PWA manifest
│   └── icons/                 # Iconos PWA
├── src/
│   ├── app/
│   │   ├── api/               # API Routes
│   │   │   ├── auth/          # Autenticación
│   │   │   ├── expenses/      # Gastos
│   │   │   ├── incomes/       # Ingresos
│   │   │   ├── budgets/       # Presupuestos
│   │   │   └── ...
│   │   ├── globals.css        # Estilos globales
│   │   ├── layout.tsx         # Layout raíz
│   │   └── page.tsx           # Página principal
│   ├── components/
│   │   ├── ui/                # Componentes shadcn/ui
│   │   ├── auth/              # Componentes de autenticación
│   │   ├── dashboard/         # Componentes del dashboard
│   │   ├── expenses/          # Componentes de gastos
│   │   ├── layout/            # Layout components
│   │   └── ...
│   ├── hooks/                 # Custom hooks
│   ├── lib/
│   │   ├── db.ts              # Cliente Prisma
│   │   ├── auth.ts            # Configuración NextAuth
│   │   ├── utils.ts           # Utilidades
│   │   └── mock-data.ts       # Datos de prueba
│   └── store/                 # Estado global (Zustand)
├── db/
│   └── custom.db              # Base de datos SQLite
├── docs/
│   ├── MANUAL_USUARIO.md
│   └── MANUAL_TECNICO.md
├── scripts/
│   └── import-excel-data.py   # Script de importación
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

---

## 4. BASE DE DATOS

### Esquema Prisma

```prisma
// Usuarios
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String
  password  String
  role      Role     @default(USER)
  currency  String   @default("COP")
  // ...relaciones
}

enum Role {
  ADMIN
  USER
  VIEWER
}

// Gastos
model Expense {
  id          String   @id @default(cuid())
  userId      String
  categoryId  String
  amount      Float
  currency    String   @default("COP")
  description String?
  date        DateTime
  // ...relaciones
}

// Categorías
model Category {
  id        String       @id @default(cuid())
  name      String
  icon      String
  color     String
  type      CategoryType
  // ...relaciones
}

enum CategoryType {
  INCOME
  EXPENSE
  BOTH
}
```

### Comandos Prisma

```bash
# Crear/actualizar tablas
bun run db:push

# Generar cliente
bun run db:generate

# Crear migración
bun run db:migrate

# Resetear base de datos
bun run db:reset
```

### Consultas Comunes

```typescript
// Obtener gastos del usuario
const expenses = await db.expense.findMany({
  where: { userId },
  include: { category: true },
  orderBy: { date: 'desc' }
});

// Crear gasto
const expense = await db.expense.create({
  data: {
    userId,
    categoryId,
    amount,
    currency,
    description,
    date
  }
});

// Resumen mensual
const summary = await db.expense.aggregate({
  where: {
    userId,
    date: {
      gte: startOfMonth,
      lte: endOfMonth
    }
  },
  _sum: { amount: true }
});
```

---

## 5. API REST

### Endpoints

#### Autenticación

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | /api/auth/register | Registrar usuario |
| POST | /api/auth/login | Iniciar sesión |
| POST | /api/auth/logout | Cerrar sesión |
| GET | /api/auth/session | Obtener sesión |

#### Gastos

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/expenses | Listar gastos |
| POST | /api/expenses | Crear gasto |
| GET | /api/expenses/:id | Obtener gasto |
| PATCH | /api/expenses/:id | Actualizar gasto |
| DELETE | /api/expenses/:id | Eliminar gasto |

#### Presupuestos

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/budgets | Listar presupuestos |
| POST | /api/budgets | Crear presupuesto |
| PATCH | /api/budgets/:id | Actualizar presupuesto |

### Formato de Respuesta

```typescript
// Éxito
{
  success: true,
  data: { ... }
}

// Error
{
  success: false,
  error: "Mensaje de error"
}

// Lista paginada
{
  success: true,
  data: [...],
  pagination: {
    page: 1,
    limit: 10,
    total: 100
  }
}
```

---

## 6. COMPONENTES PRINCIPALES

### Estructura de un Componente

```tsx
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface MyComponentProps {
  title: string;
  data: SomeType[];
}

export function MyComponent({ title, data }: MyComponentProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Card>
      <CardHeader>{title}</CardHeader>
      <CardContent>
        {/* Contenido */}
      </CardContent>
    </Card>
  );
}
```

### Hook Personalizado

```tsx
// hooks/use-expenses.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export function useExpenses() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["expenses"],
    queryFn: () => fetch("/api/expenses").then(r => r.json())
  });

  const createMutation = useMutation({
    mutationFn: (expense) => 
      fetch("/api/expenses", {
        method: "POST",
        body: JSON.stringify(expense)
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
    }
  });

  return {
    expenses: data,
    isLoading,
    createExpense: createMutation.mutate
  };
}
```

---

## 7. GUÍA DE INSTALACIÓN

### Requisitos Previos

- **Bun** instalado (https://bun.sh)
- **Node.js** 18+ (para compatibilidad)

### Pasos de Instalación

```bash
# 1. Clonar o descargar el proyecto
cd my-project

# 2. Instalar dependencias
bun install

# 3. Configurar variables de entorno
# Crear archivo .env con:
# DATABASE_URL="file:./db/custom.db"
# NEXTAUTH_SECRET="tu-secreto-seguro"
# NEXTAUTH_URL="http://localhost:3000"

# 4. Inicializar base de datos
bun run db:push

# 5. Iniciar servidor de desarrollo
bun run dev
```

### Variables de Entorno

```env
# Base de datos
DATABASE_URL="file:./db/custom.db"

# NextAuth
NEXTAUTH_SECRET="genera-un-secreto-seguro"
NEXTAUTH_URL="http://localhost:3000"

# Opcional: OAuth providers
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
```

---

## 8. GUÍA DE DESARROLLO

### Comandos Disponibles

```bash
# Desarrollo
bun run dev          # Iniciar servidor

# Calidad de código
bun run lint         # Ejecutar ESLint

# Base de datos
bun run db:push      # Sincronizar esquema
bun run db:generate  # Generar cliente Prisma
bun run db:migrate   # Crear migración
```

### Agregar Nuevo Componente

```bash
# Crear archivo en src/components/
touch src/components/mi-componente.tsx
```

### Agregar Nueva Ruta API

```bash
# Crear directorio y archivo
mkdir -p src/app/api/mi-ruta
touch src/app/api/mi-ruta/route.ts
```

### Estándares de Código

- **TypeScript**: Tipado estricto
- **Componentes**: "use client" para componentes interactivos
- **Estilos**: Tailwind CSS, evitar CSS inline
- **Naming**: camelCase para variables, PascalCase para componentes

---

## 9. DESPLIEGUE

### Build de Producción

```bash
# Generar build
bun run build

# Iniciar servidor
bun run start
```

### Plataformas Recomendadas

- **Vercel**: Recomendado para Next.js
- **Railway**: Alternativa con SQLite
- **Docker**: Para despliegue propio

### Docker (Opcional)

```dockerfile
FROM oven/bun:1
WORKDIR /app
COPY . .
RUN bun install
RUN bun run build
EXPOSE 3000
CMD ["bun", "run", "start"]
```

---

## 10. SOLUCIÓN DE PROBLEMAS

### Error: "Cannot find module"

```bash
# Reinstalar dependencias
rm -rf node_modules
bun install
```

### Error: "Database connection failed"

```bash
# Verificar que existe el directorio db
mkdir -p db
bun run db:push
```

### Error: "Prisma Client not generated"

```bash
bun run db:generate
```

### Error: "Port 3000 already in use"

```bash
# Encontrar proceso
lsof -i :3000
# Matar proceso
kill -9 <PID>
```

### Limpiar Cache

```bash
rm -rf .next
rm -rf node_modules/.cache
```

---

## 📞 SOPORTE TÉCNICO

Para problemas técnicos o contribuciones:

- **Issues**: Crear un issue en el repositorio
- **Pull Requests**: Bienvenidos

---

*Finanzas App v1.0.0 - Manual Técnico*
