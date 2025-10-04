import { createClient } from "./supabase/client"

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

// Client-side auth functions
export const auth = {
  async signUp(email: string, password: string, name?: string) {
    const supabase = createClient()
    
    console.log("Starting Supabase signup with client library...")
    console.log("Email:", email)
    console.log("Name:", name)

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name || ""
          }
        }
      })

      console.log("Supabase signup response:", { data, error })

      if (error) {
        console.error("Supabase signup error:", error)
        return { data: null, error }
      }

      return { data, error: null }
    } catch (err) {
      console.error("Supabase signup exception:", err)
      return { 
        data: null, 
        error: { 
          message: err instanceof Error ? err.message : "Unknown error",
          details: err
        } 
      }
    }
  },

  async signIn(email: string, password: string) {
    const supabase = createClient()
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { data, error }
  },

  async signInWithGoogle() {
    const supabase = createClient()
    const redirectUrl =
      process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ||
      (typeof window !== "undefined" ? `${window.location.origin}/auth/callback` : "/auth/callback")

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: redirectUrl,
      },
    })
    return { data, error }
  },

  async signOut() {
    const supabase = createClient()
    const { error } = await supabase.auth.signOut()
    return { error }
  },

  async getUser() {
    const supabase = createClient()
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()
    return { user, error }
  },

  // Profile management
  async updateProfile(userId: string, updates: Partial<User>) {
    const supabase = createClient()
    const { data, error } = await supabase
      .from("users")
      .update(updates)
      .eq("id", userId)
      .select()
      .single()
    return { data, error }
  },

  // Matcha Shelf management
  async addToShelf(productId: string, notes?: string, rating?: number) {
    const supabase = createClient()
    const { data, error } = await supabase
      .from("matcha_shelf")
      .insert({
        product_id: productId,
        notes,
        rating,
      })
      .select()
      .single()
    return { data, error }
  },

  async removeFromShelf(shelfItemId: string) {
    const supabase = createClient()
    const { error } = await supabase
      .from("matcha_shelf")
      .delete()
      .eq("id", shelfItemId)
    return { error }
  },

  async updateShelfItem(shelfItemId: string, updates: { notes?: string; rating?: number }) {
    const supabase = createClient()
    const { data, error } = await supabase
      .from("matcha_shelf")
      .update(updates)
      .eq("id", shelfItemId)
      .select()
      .single()
    return { data, error }
  },

  async getShelf() {
    const supabase = createClient()
    const { data, error } = await supabase
      .from("matcha_shelf")
      .select(`
        *,
        product:matcha_products(id, name, brand, image_url)
      `)
      .order("added_at", { ascending: false })
    return { data, error }
  },

  // Reviews management
  async createReview(productId: string, review: {
    rating: number
    title?: string
    review_text: string
    flavor_score?: number
    quality_score?: number
    value_score?: number
  }) {
    const supabase = createClient()
    const { data, error } = await supabase
      .from("matcha_reviews")
      .insert({
        product_id: productId,
        ...review,
      })
      .select()
      .single()
    return { data, error }
  },

  async updateReview(reviewId: string, updates: Partial<MatchaReview>) {
    const supabase = createClient()
    const { data, error } = await supabase
      .from("matcha_reviews")
      .update(updates)
      .eq("id", reviewId)
      .select()
      .single()
    return { data, error }
  },

  async deleteReview(reviewId: string) {
    const supabase = createClient()
    const { error } = await supabase
      .from("matcha_reviews")
      .delete()
      .eq("id", reviewId)
    return { error }
  },

  async getProductReviews(productId: string) {
    const supabase = createClient()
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

  async getUserReviews() {
    const supabase = createClient()
    const { data, error } = await supabase
      .from("matcha_reviews")
      .select(`
        *,
        product:matcha_products(id, name, brand, image_url)
      `)
      .order("created_at", { ascending: false })
    return { data, error }
  },

  async getAggregatedProductReviews(productIds: string[]) {
    try {
      if (!productIds || productIds.length === 0) {
        return { data: {}, error: null }
      }

      const supabase = createClient()
      const { data, error } = await supabase
        .from("matcha_reviews")
        .select("product_id, rating")
        .in("product_id", productIds)
      
      if (error) {
        console.error("Supabase error in getAggregatedProductReviews:", error)
        return { data: null, error }
      }

      // Aggregate reviews by product_id
      const aggregated = productIds.reduce((acc, productId) => {
        const productReviews = data?.filter(review => review.product_id === productId) || []
        const ratings = productReviews.map(review => review.rating).filter(rating => typeof rating === 'number')
        
        acc[productId] = {
          averageRating: ratings.length > 0 ? Math.round((ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length) * 10) / 10 : 0,
          reviewCount: ratings.length
        }
        
        return acc
      }, {} as Record<string, { averageRating: number; reviewCount: number }>)

      return { data: aggregated, error: null }
    } catch (exception) {
      console.error("Exception in getAggregatedProductReviews:", exception)
      return { data: null, error: exception }
    }
  },

  // Stories management
  async createStory(story: {
    title: string
    content: string
    image_urls?: string[]
    tags?: string[]
    is_public?: boolean
  }) {
    const supabase = createClient()
    const { data, error } = await supabase
      .from("matcha_stories")
      .insert(story)
      .select()
      .single()
    return { data, error }
  },

  async updateStory(storyId: string, updates: Partial<MatchaStory>) {
    const supabase = createClient()
    const { data, error } = await supabase
      .from("matcha_stories")
      .update(updates)
      .eq("id", storyId)
      .select()
      .single()
    return { data, error }
  },

  async deleteStory(storyId: string) {
    const supabase = createClient()
    const { error } = await supabase
      .from("matcha_stories")
      .delete()
      .eq("id", storyId)
    return { error }
  },

  async getPublicStories() {
    const supabase = createClient()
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

  async getUserStories() {
    const supabase = createClient()
    const { data, error } = await supabase
      .from("matcha_stories")
      .select("*")
      .order("created_at", { ascending: false })
    return { data, error }
  },
}
