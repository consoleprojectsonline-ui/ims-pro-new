import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://wawfsmfmlktzlywlwygj.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indhd2ZzbWZtbGt0emx5d2x3eWdqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYwMzMzMTAsImV4cCI6MjA3MTYwOTMxMH0.20eRR_ELxg7DYhXeviT5asOf4EiKbFuHmEdfIe8voN4'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          name: string
          email: string
          role: 'admin' | 'user'
          status: 'active' | 'inactive'
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          email: string
          role: 'admin' | 'user'
          status?: 'active' | 'inactive'
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          role?: 'admin' | 'user'
          status?: 'active' | 'inactive'
          created_at?: string
        }
      }
      customers: {
        Row: {
          id: string
          name: string
          area_id: string
          provider_id: string
          plan_id: string
          status: 'active' | 'inactive'
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          area_id: string
          provider_id: string
          plan_id: string
          status?: 'active' | 'inactive'
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          area_id?: string
          provider_id?: string
          plan_id?: string
          status?: 'active' | 'inactive'
          created_at?: string
        }
      }
      plans: {
        Row: {
          id: string
          name: string
          speed: string
          price: number
          data_limit: string
          status: 'active' | 'inactive'
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          speed: string
          price: number
          data_limit: string
          status?: 'active' | 'inactive'
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          speed?: string
          price?: number
          data_limit?: string
          status?: 'active' | 'inactive'
          created_at?: string
        }
      }
      areas: {
        Row: {
          id: string
          name: string
          region: string
          status: 'active' | 'inactive'
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          region: string
          status?: 'active' | 'inactive'
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          region?: string
          status?: 'active' | 'inactive'
          created_at?: string
        }
      }
      providers: {
        Row: {
          id: string
          name: string
          contact_info: string
          areas: string[]
          status: 'active' | 'inactive'
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          contact_info: string
          areas: string[]
          status?: 'active' | 'inactive'
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          contact_info?: string
          areas?: string[]
          status?: 'active' | 'inactive'
          created_at?: string
        }
      }
    }
  }
}
