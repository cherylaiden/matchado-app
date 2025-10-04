import { createClient as createServerClient } from "./supabase/server"

export type User = {
  id: string
  email: string
  name?: string
  avatar_url?: string
  created_at: string
  updated_at: string
}

export type MatchaShelfItem = {
  id: string
  user_id: string
  product_id: string
  added_at: string
  notes?: string
  rating?: number
  product?: {
    id: string
    name: string
    brand: string
    image_url?: string
  }
}

export type MatchaReview = {
  id: string
  user_id: string
  product_id: string
  rating: number
  title?: string
  review_text: string
  flavor_score?: number
  quality_score?: number
  value_score?: number
  created_at: string
  updated_at: string
  product?: {
    id: string
    name: string
    brand: string
    image_url?: string
  }
  user?: {
    id: string
    name?: string
    avatar_url?: string
  }
}

export type MatchaStory = {
  id: string
  user_id: string
  title: string
  content: string
  image_urls?: string[]
  tags?: string[]
  is_public: boolean
  created_at: string
  updated_at: string
  user?: {
    id: string
    name?: string
    avatar_url?: string
  }
}

// Server-side auth functions
export const serverAuth = {
  async getUser() {
    const supabase = await createServerClient()
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()
    return { user, error }
  },

  async getUserProfile(userId: string): Promise<{ user: User | null; error: any }> {
    const supabase = await createServerClient()
    const { data: user, error } = await supabase.from("users").select("*").eq("id", userId).single()

    return { user, error }
  },

  async getShelf(userId: string): Promise<{ data: MatchaShelfItem[] | null; error: any }> {
    const supabase = await createServerClient()
    const { data, error } = await supabase
      .from("matcha_shelf")
      .select(`
        *,
        product:matcha_products(id, name, brand, image_url)
      `)
      .eq("user_id", userId)
      .order("added_at", { ascending: false })
    return { data, error }
  },

  async getProductReviews(productId: string): Promise<{ data: MatchaReview[] | null; error: any }> {
    const supabase = await createServerClient()
    const { data, error } = await supabase
      .from("matcha_reviews")
      .select(`
        *,
        user:users(id, name, avatar_url)
      `)
      .eq("product_id", productId)
      .order("created_at", { ascending: false })
    return { data, error }
  },

  async getPublicStories(): Promise<{ data: MatchaStory[] | null; error: any }> {
    const supabase = await createServerClient()
    const { data, error } = await supabase
      .from("matcha_stories")
      .select(`
        *,
        user:users(id, name, avatar_url)
      `)
      .eq("is_public", true)
      .order("created_at", { ascending: false })
    return { data, error }
  },
}
