"use client"

import { useSession, signIn, signOut } from "next-auth/react"
import { useCallback } from "react"

interface User {
  id: string
  email: string
  name: string
  role: string
  avatar?: string | null
  currency: string
  locale: string
}

interface UseAuthReturn {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  isAdmin: boolean
  isViewer: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => Promise<void>
  refreshSession: () => Promise<void>
}

export function useAuth(): UseAuthReturn {
  const { data: session, status, update } = useSession()

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const result = await signIn("credentials", {
          email,
          password,
          redirect: false,
        })

        if (result?.error) {
          return { success: false, error: result.error }
        }

        return { success: true }
      } catch (error) {
        console.error("Login error:", error)
        return { success: false, error: "Error de conexión" }
      }
    },
    []
  )

  const logout = useCallback(async () => {
    try {
      await signOut({ redirect: false })
    } catch (error) {
      console.error("Logout error:", error)
    }
  }, [])

  const refreshSession = useCallback(async () => {
    try {
      await update()
    } catch (error) {
      console.error("Refresh session error:", error)
    }
  }, [update])

  const isLoading = status === "loading"
  const isAuthenticated = !!session?.user
  const user = session?.user as User | null
  const isAdmin = user?.role === "ADMIN"
  const isViewer = user?.role === "VIEWER"

  return {
    user,
    isLoading,
    isAuthenticated,
    isAdmin,
    isViewer,
    login,
    logout,
    refreshSession,
  }
}
