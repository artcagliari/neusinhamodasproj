import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabaseEnvError =
  !supabaseUrl || !supabaseAnonKey
    ? 'Variaveis VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY nao configuradas.'
    : null

export const supabase = supabaseEnvError ? null : createClient(supabaseUrl, supabaseAnonKey)
