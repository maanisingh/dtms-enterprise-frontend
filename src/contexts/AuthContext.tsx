import React, { createContext, useContext, useEffect, useState } from 'react'
import { auth, User, Session, AuthError } from '../lib/supabase'

interface AuthContextType {
  user: User | null
  session: Session | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>
  signUp: (email: string, password: string) => Promise<{ error: AuthError | null }>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<{ error: AuthError | null }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check for existing session
    const loadSession = async () => {
      const session = auth.getSession()
      if (session) {
        // Verify session is still valid
        const { data } = await auth.getUser()
        if (data.user) {
          setSession(session)
          setUser(data.user)
        } else {
          setSession(null)
          setUser(null)
        }
      }
      setLoading(false)
    }

    loadSession()
  }, [])

  const signIn = async (email: string, password: string) => {
    const { data, error } = await auth.signIn(email, password)
    if (data) {
      setSession(data)
      setUser(data.user)
    }
    return { error }
  }

  const signUp = async (email: string, password: string) => {
    const { data, error } = await auth.signUp(email, password)
    if (data) {
      setSession(data)
      setUser(data.user)
    }
    return { error }
  }

  const signOut = async () => {
    await auth.signOut()
    setSession(null)
    setUser(null)
  }

  const resetPassword = async (email: string) => {
    // TODO: Implement password reset in backend
    return { error: { message: 'Password reset not yet implemented' } }
  }

  const value = {
    user,
    session,
    loading,
    signIn,
    signUp,
    signOut,
    resetPassword,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
