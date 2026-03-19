/* eslint-disable react-refresh/only-export-components */
import type { ReactNode } from 'react'
import { createContext, useContext, useEffect, useState } from 'react'

// Local user type matching server
export interface User {
  id: number
  email: string
  name: string | null
  created_at: string
}

interface AuthError {
  message: string
}

interface AuthContextType {
  isAuthenticated: boolean
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>
  signOut: () => Promise<void>
  signUp: (email: string, password: string, name: string) => Promise<{ error: AuthError | null }>
  user: User | null
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Auth API URL - defaults to localhost:3001
const AUTH_API_URL = import.meta.env.VITE_AUTH_API_URL || 'http://localhost:3001'

// Storage keys
const USER_STORAGE_KEY = 'comms_user'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<null | User>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Load user from localStorage on mount
    const storedUser = localStorage.getItem(USER_STORAGE_KEY)
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser))
      } catch {
        localStorage.removeItem(USER_STORAGE_KEY)
      }
    }
    setLoading(false)
  }, [])

  const signIn = async (email: string, password: string) => {
    try {
      const response = await fetch(`${AUTH_API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (data.error) {
        return { error: { message: data.error } }
      }

      // Store user in state and localStorage
      setUser(data.user)
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user))

      return { error: null }
    } catch (err) {
      console.error('Sign in error:', err)
      return { error: { message: 'Failed to connect to auth server' } }
    }
  }

  const signUp = async (email: string, password: string, name: string) => {
    try {
      const response = await fetch(`${AUTH_API_URL}/api/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, name }),
      })

      const data = await response.json()

      if (data.error) {
        return { error: { message: data.error } }
      }

      // Store user in state and localStorage
      setUser(data.user)
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user))

      return { error: null }
    } catch (err) {
      console.error('Sign up error:', err)
      return { error: { message: 'Failed to connect to auth server' } }
    }
  }

  const signOut = async () => {
    setUser(null)
    localStorage.removeItem(USER_STORAGE_KEY)
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: !!user,
        loading,
        signIn,
        signOut,
        signUp,
        user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
