import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import { authAPI } from '@/services/api'
import type { User, RegisterRequest } from '@/types'

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: RegisterRequest) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // Kiểm tra user đã đăng nhập khi load app
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('access_token')
      const savedUser = localStorage.getItem('user')

      if (token && savedUser) {
        try {
          const response = await authAPI.getCurrentUser()
          setUser(response.data.user)
        } catch (error) {
          // Token không hợp lệ, xóa và logout
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
          localStorage.removeItem('user')
          setUser(null)
        }
      }
      setLoading(false)
    }

    checkAuth()
  }, [])

  const login = async (email: string, password: string) => {
    try {
      const response = await authAPI.login({ email, password })
      const { access_token, refresh_token, user } = response.data

      // Lưu tokens và user info
      localStorage.setItem('access_token', access_token)
      localStorage.setItem('refresh_token', refresh_token)
      localStorage.setItem('user', JSON.stringify(user))

      setUser(user)
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Đăng nhập thất bại')
    }
  }

  const register = async (data: RegisterRequest): Promise<void> => {
    try {
      await authAPI.register(data)
      // Sau khi đăng ký thành công, có thể tự động đăng nhập hoặc redirect
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Đăng ký thất bại')
    }
  }

  const logout = () => {
    authAPI.logout()
    setUser(null)
  }

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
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
