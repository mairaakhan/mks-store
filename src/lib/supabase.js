import { createClient } from '@supabase/supabase-js'
import { demoDb } from './demoDb'
const url = import.meta.env.VITE_SUPABASE_URL, key = import.meta.env.VITE_SUPABASE_ANON_KEY
export const isDemo = !url || !key
export const db = isDemo ? demoDb : createClient(url, key)
