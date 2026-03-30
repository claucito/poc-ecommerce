import { createContext, useContext, useCallback, useState, useEffect, ReactNode } from 'react'
import { customerApi, USER_TOKEN_KEY, type User } from '../api/client'

type AuthContextValue = {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (body: { email: string; password: string; name?: string; last_name?: string; date_of_birth?: string; address?: string; phone?: string }) => Promise<void>
  logout: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem(USER_TOKEN_KEY)
    if (!token) {
      setUser(null)
      setLoading(false)
      return
    }
    try {
      const u = await customerApi.get<User>('/customer/me')
      setUser(u)
    } catch {
      localStorage.removeItem(USER_TOKEN_KEY)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  const login = useCallback(async (email: string, password: string) => {
    const { token, user: u } = await customerApi.auth.login(email, password)
    localStorage.setItem(USER_TOKEN_KEY, token)
    setUser(u)
  }, [])

  const register = useCallback(
    async (body: { email: string; password: string; name?: string; last_name?: string; date_of_birth?: string; address?: string; phone?: string }) => {
      const { token, user: u } = await customerApi.auth.register(body)
      localStorage.setItem(USER_TOKEN_KEY, token)
      setUser(u)
    },
    []
  )

  const logout = useCallback(() => {
    localStorage.removeItem(USER_TOKEN_KEY)
    setUser(null)
  }, [])

  const value: AuthContextValue = {
    user,
    loading,
    login,
    register,
    logout,
    refreshUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
