/**
 * Self-hosted authentication client
 * Connects to our own auth API on /api/auth
 */

const API_BASE = '/api/auth'

// Type definitions for auth
export interface User {
  id: string
  email: string
  created_at: string
}

export interface Session {
  access_token: string
  refresh_token: string
  user: User
}

export interface AuthError {
  message: string
  status?: number
}

class AuthClient {
  private getStoredSession(): Session | null {
    const sessionStr = localStorage.getItem('dtms_session')
    if (!sessionStr) return null
    try {
      return JSON.parse(sessionStr)
    } catch {
      return null
    }
  }

  private setStoredSession(session: Session | null) {
    if (session) {
      localStorage.setItem('dtms_session', JSON.stringify(session))
    } else {
      localStorage.removeItem('dtms_session')
    }
  }

  async signUp(email: string, password: string): Promise<{ data: Session | null, error: AuthError | null }> {
    try {
      const response = await fetch(`${API_BASE}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        return { data: null, error: { message: data.detail || 'Registration failed', status: response.status } }
      }

      this.setStoredSession(data)
      return { data, error: null }
    } catch (error) {
      return { data: null, error: { message: 'Network error during registration' } }
    }
  }

  async signIn(email: string, password: string): Promise<{ data: Session | null, error: AuthError | null }> {
    try {
      const response = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        return { data: null, error: { message: data.detail || 'Invalid credentials', status: response.status } }
      }

      this.setStoredSession(data)
      return { data, error: null }
    } catch (error) {
      return { data: null, error: { message: 'Network error during login' } }
    }
  }

  async signOut(): Promise<void> {
    this.setStoredSession(null)
  }

  async getUser(): Promise<{ data: { user: User | null }, error: AuthError | null }> {
    const session = this.getStoredSession()
    if (!session) {
      return { data: { user: null }, error: null }
    }

    try {
      const response = await fetch(`${API_BASE}/me`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      })

      if (!response.ok) {
        // Token expired or invalid
        this.setStoredSession(null)
        return { data: { user: null }, error: { message: 'Session expired' } }
      }

      const user = await response.json()
      return { data: { user }, error: null }
    } catch (error) {
      return { data: { user: null }, error: { message: 'Network error' } }
    }
  }

  getSession(): Session | null {
    return this.getStoredSession()
  }

  onAuthStateChange(callback: (event: string, session: Session | null) => void): { data: { subscription: { unsubscribe: () => void } } } {
    // Simple implementation - calls callback immediately with current session
    const session = this.getStoredSession()
    callback('SIGNED_IN', session)

    // Return unsubscribe function
    return {
      data: {
        subscription: {
          unsubscribe: () => {}
        }
      }
    }
  }
}

export const auth = new AuthClient()
