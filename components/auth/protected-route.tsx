"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "./auth-provider"

interface ProtectedRouteProps {
  children: React.ReactNode
  requireAuth?: boolean
  redirectTo?: string
}

export function ProtectedRoute({ 
  children, 
  requireAuth = true, 
  redirectTo = "/login" 
}: ProtectedRouteProps) {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [forceShow, setForceShow] = useState(false)

  useEffect(() => {
    if (!loading) {
      if (requireAuth && !user) {
        router.push(redirectTo)
      } else if (!requireAuth && user) {
        router.push("/")
      }
    }
  }, [user, loading, requireAuth, redirectTo, router])

  // For signup pages, force show the form after a delay if auth system is stuck
  useEffect(() => {
    if (!requireAuth && loading) {
      const timer = setTimeout(() => {
        setForceShow(true)
      }, 2000) // Show form after 2 seconds
      
      return () => clearTimeout(timer)
    }
  }, [requireAuth, loading])

  // For signup pages (requireAuth=false), show the form even if loading fails
  if (!requireAuth) {
    // If we're still loading and haven't forced show yet, show loading
    if (loading && !forceShow) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading...</p>
            <p className="text-sm text-muted-foreground mt-2">If this takes too long, the form will appear automatically</p>
          </div>
        </div>
      )
    }
    
    // If we've forced show or loading is complete, show the form
    if (forceShow || !loading) {
      return <>{children}</>
    }
  }

  // Show loading state for protected routes
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  // For protected routes (requireAuth=true): show children only if user exists
  if (requireAuth && !user) {
    return null
  }

  // For public routes (requireAuth=false): show children only if NO user exists
  if (!requireAuth && user) {
    return null
  }

  return <>{children}</>
}
