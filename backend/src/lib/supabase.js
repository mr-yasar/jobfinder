import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Database initialization failed: SUPABASE_URL and SUPABASE_SERVICE_KEY environment variables are required.')
}

export const supabase = createClient(supabaseUrl, supabaseKey)
