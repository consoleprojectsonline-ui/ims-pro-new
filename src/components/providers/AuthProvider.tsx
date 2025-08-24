'use client'

import { useEffect } from 'react'
import { useAuthStore } from '@/lib/auth-store'

interface AuthProviderProps {
  children: React.ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { checkUser } = useAuthStore()

  useEffect(() => {
    checkUser()
  }, [checkUser])

  return <>{children}</>
}
