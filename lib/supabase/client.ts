import { createBrowserClient } from "@supabase/ssr"

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://rfssiqwmsroxhwchsyqs.supabase.co"
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJmc3NpcXdtc3JveGh3Y2hzeXFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY1Mjg4MDIsImV4cCI6MjA3MjEwNDgwMn0.RYo-bQmog5_jQmtoshkW3DrjMg8I-oEjfnarkN1Tf18"

  console.log("Supabase client - URL:", supabaseUrl)
  console.log("Supabase client - Key exists:", !!supabaseAnonKey)

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Missing Supabase environment variables")
  }

  return createBrowserClient(supabaseUrl, supabaseAnonKey)
}
