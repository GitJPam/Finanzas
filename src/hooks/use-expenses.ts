"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

// Types
export interface Category {
  id: string
  name: string
  icon: string
  color: string
  type?: string
}

export interface Expense {
  id: string
  userId: string
  categoryId: string
  amount: number
  currency: string
  amountBase: number
  description: string | null
  date: Date
  isRecurring: boolean
  recurrencePattern: string | null
  receipt: string | null
  location: string | null
  notes: string | null
  createdAt: Date
  updatedAt: Date
  category: Category
}

export interface ExpenseFilters {
  page?: number
  limit?: number
  fechaInicio?: string
  fechaFin?: string
  categoria?: string
  montoMin?: string
  montoMax?: string
  search?: string
}

export interface ExpensesResponse {
  success: boolean
  data: {
    expenses: Expense[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
    }
    stats: {
      total: number
      min: number
      max: number
      avg: number
    }
  }
}

export interface CreateExpenseData {
  amount: number
  currency?: string
  categoryId: string
  description?: string
  date: string
  isRecurring?: boolean
  recurrencePattern?: "daily" | "weekly" | "monthly" | "yearly"
  location?: string
  notes?: string
}

export interface UpdateExpenseData extends Partial<CreateExpenseData> {
  id: string
}

// Fetch expenses with filters
async function fetchExpenses(filters: ExpenseFilters = {}): Promise<ExpensesResponse> {
  const params = new URLSearchParams()
  
  if (filters.page) params.append("page", filters.page.toString())
  if (filters.limit) params.append("limit", filters.limit.toString())
  if (filters.fechaInicio) params.append("fechaInicio", filters.fechaInicio)
  if (filters.fechaFin) params.append("fechaFin", filters.fechaFin)
  if (filters.categoria) params.append("categoria", filters.categoria)
  if (filters.montoMin) params.append("montoMin", filters.montoMin)
  if (filters.montoMax) params.append("montoMax", filters.montoMax)
  if (filters.search) params.append("search", filters.search)

  const response = await fetch(`/api/expenses?${params.toString()}`)
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || "Error al obtener gastos")
  }
  
  return response.json()
}

// Fetch single expense
async function fetchExpense(id: string): Promise<{ success: boolean; data: Expense }> {
  const response = await fetch(`/api/expenses/${id}`)
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || "Error al obtener gasto")
  }
  
  return response.json()
}

// Create expense
async function createExpense(data: CreateExpenseData): Promise<{ success: boolean; data: Expense; message: string }> {
  const response = await fetch("/api/expenses", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || "Error al crear gasto")
  }
  
  return response.json()
}

// Update expense
async function updateExpense(data: UpdateExpenseData): Promise<{ success: boolean; data: Expense; message: string }> {
  const { id, ...updateData } = data
  const response = await fetch(`/api/expenses/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updateData),
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || "Error al actualizar gasto")
  }
  
  return response.json()
}

// Delete expense
async function deleteExpense(id: string): Promise<{ success: boolean; message: string }> {
  const response = await fetch(`/api/expenses/${id}`, {
    method: "DELETE",
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || "Error al eliminar gasto")
  }
  
  return response.json()
}

// Hook for listing expenses
export function useExpenses(filters: ExpenseFilters = {}) {
  return useQuery({
    queryKey: ["expenses", filters],
    queryFn: () => fetchExpenses(filters),
  })
}

// Hook for single expense
export function useExpense(id: string | null) {
  return useQuery({
    queryKey: ["expense", id],
    queryFn: () => fetchExpense(id!),
    enabled: !!id,
  })
}

// Hook for expense mutations
export function useExpenseMutations() {
  const queryClient = useQueryClient()

  const createMutation = useMutation({
    mutationFn: createExpense,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] })
      toast.success("Gasto creado exitosamente")
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })

  const updateMutation = useMutation({
    mutationFn: updateExpense,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] })
      queryClient.invalidateQueries({ queryKey: ["expense"] })
      toast.success("Gasto actualizado exitosamente")
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteExpense,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] })
      toast.success("Gasto eliminado exitosamente")
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })

  return {
    createExpense: createMutation.mutate,
    updateExpense: updateMutation.mutate,
    deleteExpense: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  }
}

// Format currency
export function formatCurrency(amount: number, currency: string = "COP"): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)
}

// Format date
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date
  return new Intl.DateTimeFormat("es-CO", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(d)
}
