"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"
import { auth, type MatchaShelfItem, type MatchaReview, type MatchaStory } from "@/lib/auth-client"

interface AuthContextType {
  user: User | null
  loading: boolean
  signOut: () => Promise<void>
  // Profile management
  updateProfile: (updates: Partial<{ name?: string; avatar_url?: string }>) => Promise<{ data: any; error: any }>
  // Matcha Shelf management
  addToShelf: (productId: string, notes?: string, rating?: number) => Promise<{ data: any; error: any }>
  removeFromShelf: (shelfItemId: string) => Promise<{ error: any }>
  updateShelfItem: (shelfItemId: string, updates: { notes?: string; rating?: number }) => Promise<{ data: any; error: any }>
  getShelf: () => Promise<{ data: MatchaShelfItem[] | null; error: any }>
  // Reviews management
  createReview: (productId: string, review: {
    rating: number
    title?: string
    review_text: string
    flavor_score?: number
    quality_score?: number
    value_score?: number
  }) => Promise<{ data: any; error: any }>
  updateReview: (reviewId: string, updates: Partial<MatchaReview>) => Promise<{ data: any; error: any }>
  deleteReview: (reviewId: string) => Promise<{ error: any }>
  getProductReviews: (productId: string) => Promise<{ data: MatchaReview[] | null; error: any }>
  getUserReviews: () => Promise<{ data: MatchaReview[] | null; error: any }>
  // Stories management
  createStory: (story: {
    title: string
    content: string
    image_urls?: string[]
    tags?: string[]
    is_public?: boolean
  }) => Promise<{ data: any; error: any }>
  updateStory: (storyId: string, updates: Partial<MatchaStory>) => Promise<{ data: any; error: any }>
  deleteStory: (storyId: string) => Promise<{ error: any }>
  getPublicStories: () => Promise<{ data: MatchaStory[] | null; error: any }>
  getUserStories: () => Promise<{ data: MatchaStory[] | null; error: any }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return

    // Get initial session
    const getInitialSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession()
        setUser(session?.user ?? null)
        setLoading(false)
      } catch (error) {
        console.error("Error getting initial session:", error)
        setLoading(false)
      }
    }

    // Set a timeout to prevent infinite loading
    const timeoutId = setTimeout(() => {
      setLoading(false)
    }, 3000) // 3 second timeout for faster response

    // Set a more aggressive timeout as fallback
    const fallbackTimeoutId = setTimeout(() => {
      setLoading(false)
    }, 8000) // 8 second fallback timeout

    getInitialSession()

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event: string, session: any) => {
      clearTimeout(timeoutId) // Clear timeout on successful auth state change
      clearTimeout(fallbackTimeoutId) // Clear fallback timeout
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => {
      clearTimeout(timeoutId)
      clearTimeout(fallbackTimeoutId)
      subscription.unsubscribe()
    }
  }, [supabase.auth, mounted])

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  const updateProfile = async (updates: Partial<{ name?: string; avatar_url?: string }>) => {
    if (!user) return { data: null, error: { message: "User not authenticated" } }
    try {
      return await auth.updateProfile(user.id, updates)
    } catch (error) {
      console.error("Error updating profile:", error)
      return { data: null, error: { message: "Failed to update profile" } }
    }
  }

  const addToShelf = async (productId: string, notes?: string, rating?: number) => {
    try {
      return await auth.addToShelf(productId, notes, rating)
    } catch (error) {
      console.error("Error adding to shelf:", error)
      return { data: null, error: { message: "Failed to add to shelf" } }
    }
  }

  const removeFromShelf = async (shelfItemId: string) => {
    try {
      return await auth.removeFromShelf(shelfItemId)
    } catch (error) {
      console.error("Error removing from shelf:", error)
      return { error: { message: "Failed to remove from shelf" } }
    }
  }

  const updateShelfItem = async (shelfItemId: string, updates: { notes?: string; rating?: number }) => {
    try {
      return await auth.updateShelfItem(shelfItemId, updates)
    } catch (error) {
      console.error("Error updating shelf item:", error)
      return { data: null, error: { message: "Failed to update shelf item" } }
    }
  }

  const getShelf = async () => {
    try {
      return await auth.getShelf()
    } catch (error) {
      console.error("Error getting shelf:", error)
      return { data: null, error: { message: "Failed to get shelf" } }
    }
  }

  const createReview = async (productId: string, review: {
    rating: number
    title?: string
    review_text: string
    flavor_score?: number
    quality_score?: number
    value_score?: number
  }) => {
    try {
      return await auth.createReview(productId, review)
    } catch (error) {
      console.error("Error creating review:", error)
      return { data: null, error: { message: "Failed to create review" } }
    }
  }

  const updateReview = async (reviewId: string, updates: Partial<MatchaReview>) => {
    try {
      return await auth.updateReview(reviewId, updates)
    } catch (error) {
      console.error("Error updating review:", error)
      return { data: null, error: { message: "Failed to update review" } }
    }
  }

  const deleteReview = async (reviewId: string) => {
    try {
      return await auth.deleteReview(reviewId)
    } catch (error) {
      console.error("Error deleting review:", error)
      return { error: { message: "Failed to delete review" } }
    }
  }

  const getProductReviews = async (productId: string) => {
    try {
      return await auth.getProductReviews(productId)
    } catch (error) {
      console.error("Error getting product reviews:", error)
      return { data: null, error: { message: "Failed to get product reviews" } }
    }
  }

  const getUserReviews = async () => {
    try {
      return await auth.getUserReviews()
    } catch (error) {
      console.error("Error getting user reviews:", error)
      return { data: null, error: { message: "Failed to get user reviews" } }
    }
  }

  const createStory = async (story: {
    title: string
    content: string
    image_urls?: string[]
    tags?: string[]
    is_public?: boolean
  }) => {
    try {
      return await auth.createStory(story)
    } catch (error) {
      console.error("Error creating story:", error)
      return { data: null, error: { message: "Failed to create story" } }
    }
  }

  const updateStory = async (storyId: string, updates: Partial<MatchaStory>) => {
    try {
      return await auth.updateStory(storyId, updates)
    } catch (error) {
      console.error("Error updating story:", error)
      return { data: null, error: { message: "Failed to update story" } }
    }
  }

  const deleteStory = async (storyId: string) => {
    try {
      return await auth.deleteStory(storyId)
    } catch (error) {
      console.error("Error deleting story:", error)
      return { error: { message: "Failed to delete story" } }
    }
  }

  const getPublicStories = async () => {
    try {
      return await auth.getPublicStories()
    } catch (error) {
      console.error("Error getting public stories:", error)
      return { data: null, error: { message: "Failed to get public stories" } }
    }
  }

  const getUserStories = async () => {
    try {
      return await auth.getUserStories()
    } catch (error) {
      console.error("Error getting user stories:", error)
      return { data: null, error: { message: "Failed to get user stories" } }
    }
  }

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      signOut,
      updateProfile,
      addToShelf,
      removeFromShelf,
      updateShelfItem,
      getShelf,
      createReview,
      updateReview,
      deleteReview,
      getProductReviews,
      getUserReviews,
      createStory,
      updateStory,
      deleteStory,
      getPublicStories,
      getUserStories,
    }}>
      {children}
    </AuthContext.Provider>
  )
}
