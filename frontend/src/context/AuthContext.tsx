import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  getCurrentUser,
  getCsrfToken,
  loginCustomer,
  logoutCustomer,
  registerCustomer,
  type AuthUser,
} from '../services/api'

interface AuthValue {
  user: AuthUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<AuthUser>
  register: (name: string, email: string, password: string) => Promise<AuthUser>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getCsrfToken()
      .then(() => getCurrentUser())
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  const login = async (email: string, password: string) => {
    await getCsrfToken()
    const nextUser = await loginCustomer(email, password)
    setUser(nextUser)
    return nextUser
  }

  const register = async (name: string, email: string, password: string) => {
    await getCsrfToken()
    const nextUser = await registerCustomer(name, email, password)
    setUser(nextUser)
    return nextUser
  }

  const logout = async () => {
    await getCsrfToken()
    await logoutCustomer()
    setUser(null)
  }

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
