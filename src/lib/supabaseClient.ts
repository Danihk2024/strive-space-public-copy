import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://fazqqzqavkzuktxrzvsw.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZhenFxenFhdmt6dWt0eHJ6dnN3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIyNDQ4OTksImV4cCI6MjA3NzgyMDg5OX0._lt4cAi2P6KvA8PfveHRLC7HVMvjwExUFDYQvRncQfc'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)