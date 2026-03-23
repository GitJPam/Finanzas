"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

// Types
export interface Category {
  id: string
  name: string
  icon: string
  color: string
  type: string
  isDefault: boolean
  userId: string | null
  createdAt: Date
  _count?: {
    expenses: number
  }
}

export interface CategoriesResponse {
  success: boolean
  data: {
    categories: Category[]
    expenseCategories: Category[]
    incomeCategories: Category[]
  }
}

export interface CreateCategoryData {
  name: string
  icon?: string
  color?: string
  type?: "INCOME" | "EXPENSE" | "BOTH"
}

export interface UpdateCategoryData extends Partial<CreateCategoryData> {
  id: string
  isActive?: boolean
}

// Fetch categories
async function fetchCategories(type?: string): Promise<CategoriesResponse> {
  const params = new URLSearchParams()
  if (type) params.append("type", type)

  const response = await fetch(`/api/categories?${params.toString()}`)
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || "Error al obtener categorías")
  }
  
  return response.json()
}

// Fetch single category
async function fetchCategory(id: string): Promise<{ success: boolean; data: Category }> {
  const response = await fetch(`/api/categories/${id}`)
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || "Error al obtener categoría")
  }
  
  return response.json()
}

// Create category
async function createCategory(data: CreateCategoryData): Promise<{ success: boolean; data: Category; message: string }> {
  const response = await fetch("/api/categories", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || "Error al crear categoría")
  }
  
  return response.json()
}

// Update category
async function updateCategory(data: UpdateCategoryData): Promise<{ success: boolean; data: Category; message: string }> {
  const { id, ...updateData } = data
  const response = await fetch(`/api/categories/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updateData),
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || "Error al actualizar categoría")
  }
  
  return response.json()
}

// Delete category
async function deleteCategory(id: string): Promise<{ success: boolean; message: string }> {
  const response = await fetch(`/api/categories/${id}`, {
    method: "DELETE",
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || "Error al eliminar categoría")
  }
  
  return response.json()
}

// Hook for listing categories
export function useCategories(type?: "INCOME" | "EXPENSE" | "BOTH") {
  return useQuery({
    queryKey: ["categories", type],
    queryFn: () => fetchCategories(type),
  })
}

// Hook for single category
export function useCategory(id: string | null) {
  return useQuery({
    queryKey: ["category", id],
    queryFn: () => fetchCategory(id!),
    enabled: !!id,
  })
}

// Hook for category mutations
export function useCategoryMutations() {
  const queryClient = useQueryClient()

  const createMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] })
      toast.success("Categoría creada exitosamente")
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })

  const updateMutation = useMutation({
    mutationFn: updateCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] })
      queryClient.invalidateQueries({ queryKey: ["category"] })
      toast.success("Categoría actualizada exitosamente")
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] })
      toast.success("Categoría eliminada exitosamente")
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })

  return {
    createCategory: createMutation.mutate,
    updateCategory: updateMutation.mutate,
    deleteCategory: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  }
}
