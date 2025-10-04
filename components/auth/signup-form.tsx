"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { auth } from "@/lib/auth-client"

export function SignupForm() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    if (password !== confirmPassword) {
      setError("Passwords don't match")
      setLoading(false)
      return
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters")
      setLoading(false)
      return
    }

    try {
      console.log("Attempting signup with:", { email, name })
      const { data, error: signUpError } = await auth.signUp(email, password, name)
      console.log("Signup response:", { data, error: signUpError })

      if (signUpError) {
        console.error("Signup error:", signUpError)
        setError(signUpError.message || "Signup failed")
        setLoading(false)
      } else if (data && (data.user || data.session)) {
        console.log("Signup successful:", data)
        setSuccess(true)
        setLoading(false)
      } else {
        console.log("No user in response:", data)
        setError("Signup failed - no user created")
        setLoading(false)
      }
    } catch (err) {
      console.error("Signup exception:", err)
      setError(err instanceof Error ? err.message : "An unexpected error occurred")
      setLoading(false)
    }
  }

  const handleGoogleSignup = async () => {
    setLoading(true)
    setError("")

    const { error: signInError } = await auth.signInWithGoogle()

    if (signInError) {
      setError(signInError.message)
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="w-full max-w-80 mx-auto">
        <div className="text-center space-y-4 mb-6">
          <h1 className="text-2xl font-bold text-white font-system-ui drop-shadow-lg">Check Your Email</h1>
          <p className="text-white/90 font-normal font-aktiv-grotesk text-sm drop-shadow-md">
            We've sent you a confirmation link at <strong className="text-white">{email}</strong>. Please check your email and click the link
            to activate your account.
          </p>
        </div>
        <Button 
          onClick={() => router.push("/login")} 
          className="w-full h-12 bg-[#91C059] text-white hover:bg-[#7BA04A] transition-colors rounded-lg font-bold tracking-wide uppercase font-gt-maru-mono text-sm shadow-lg"
        >
          Back to Login
        </Button>
      </div>
    )
  }

  return (
    <div className="w-full max-w-80 mx-auto">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-white font-system-ui drop-shadow-lg">Join the Club</h1>
      </div>
      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-300 rounded-lg">
          <p className="text-red-700 font-aktiv-grotesk text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleSignup} className="space-y-4">
        <Input
          id="name"
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          disabled={loading}
          className="w-full h-12 rounded-lg border-0 bg-white/70 backdrop-blur-sm focus:bg-white/90 focus:outline-none focus:ring-2 focus:ring-[#91C059] transition-all font-aktiv-grotesk text-sm px-4"
        />

        <Input
          id="email"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={loading}
          className="w-full h-12 rounded-lg border-0 bg-white/70 backdrop-blur-sm focus:bg-white/90 focus:outline-none focus:ring-2 focus:ring-[#91C059] transition-all font-aktiv-grotesk text-sm px-4"
        />

        <Input
          id="password"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={loading}
          className="w-full h-12 rounded-lg border-0 bg-white/70 backdrop-blur-sm focus:bg-white/90 focus:outline-none focus:ring-2 focus:ring-[#91C059] transition-all font-aktiv-grotesk text-sm px-4"
        />

        <Input
          id="confirmPassword"
          type="password"
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          disabled={loading}
          className="w-full h-12 rounded-lg border-0 bg-white/70 backdrop-blur-sm focus:bg-white/90 focus:outline-none focus:ring-2 focus:ring-[#91C059] transition-all font-aktiv-grotesk text-sm px-4"
        />

        <Button 
          type="submit" 
          className="w-full h-12 bg-[#91C059] text-white hover:bg-[#7BA04A] transition-colors rounded-lg font-bold tracking-wide uppercase font-gt-maru-mono text-sm shadow-lg" 
          disabled={loading}
        >
          {loading ? "Creating account..." : "Create Account"}
        </Button>
      </form>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-white/50" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white/40 backdrop-blur-sm px-4 py-1 rounded-full text-black font-gt-maru-mono font-bold tracking-widest">Or continue with</span>
        </div>
      </div>

      <Button 
        variant="outline" 
        onClick={handleGoogleSignup} 
        disabled={loading} 
        className="w-full h-12 bg-white/70 backdrop-blur-sm border-0 hover:bg-white/90 transition-all rounded-lg font-bold tracking-wide uppercase font-gt-maru-mono text-sm shadow-lg"
      >
          <svg className="mr-3 h-5 w-5" viewBox="0 0 24 24">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          Continue with Google
        </Button>

      <div className="text-center text-sm mt-4">
        <span className="bg-white/40 backdrop-blur-sm px-3 py-1 rounded-full text-black font-aktiv-grotesk">Already have an account? </span>
        <Link href="/login" className="bg-white/40 backdrop-blur-sm px-3 py-1 rounded-full text-black hover:bg-[#91C059] hover:text-white transition-all font-bold tracking-wide uppercase font-gt-maru-mono ml-2 inline-block">
          Sign in
        </Link>
      </div>
    </div>
  )
}
