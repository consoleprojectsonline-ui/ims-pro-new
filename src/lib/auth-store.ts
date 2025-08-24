import { create } from 'zustand'
import { supabase } from './supabase'
import { User } from '@supabase/supabase-js'

interface AuthState {
  user: User | null
  userRole: 'admin' | 'user' | null
  isLoading: boolean
  signIn: (email: string, password: string) => Promise<{ error: any }>
  signOut: () => Promise<void>
  checkUser: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  userRole: null,
  isLoading: true,

  signIn: async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      if (data.user) {
        // Get user role from profiles table
        const { data: profileData } = await supabase
          .from('users')
          .select('role')
          .eq('id', data.user.id)
          .single()

        set({
          user: data.user,
          userRole: profileData?.role || 'user',
        })
      }

      return { error: null }
    } catch (error: any) {
      return { error }
    }
  },

  signOut: async () => {
    await supabase.auth.signOut()
    set({ user: null, userRole: null })
  },

  checkUser: async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        // Get user role from profiles table
        const { data: profileData } = await supabase
          .from('users')
          .select('role')
          .eq('id', user.id)
          .single()

        set({
          user,
          userRole: profileData?.role || 'user',
        })
      }
    } catch (error) {
      console.error('Error checking user:', error)
    } finally {
      set({ isLoading: false })
    }
  },
}))
