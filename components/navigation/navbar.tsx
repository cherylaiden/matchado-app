"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { Menu, X, LogOut, User } from "lucide-react"
import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { user, signOut } = useAuth()
  const router = useRouter()

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  const closeMenu = () => {
    setIsMenuOpen(false)
  }

  const handleLogout = async () => {
    await signOut()
    router.push("/")
    closeMenu()
  }

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-[#F5F1EB]/95 backdrop-blur supports-[backdrop-filter]:bg-[#F5F1EB]/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-16">
          {/* Hamburger Menu */}
          <div className="ml-0">
            <button
              onClick={toggleMenu}
              className="text-foreground hover:text-gray-600 transition-colors p-1 -ml-2"
              aria-label="Toggle menu"
            >
              {isMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>

          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 ml-6">
            <svg 
              className="w-9 h-9 text-sky-400" 
              viewBox="0 0 24 24" 
              fill="currentColor"
            >
              <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75S7 14 17 8z"/>
            </svg>
            <span className="text-2xl font-nb-international-pro font-semibold text-foreground tracking-normal">m a t c h a d o</span>
          </Link>

          {/* Navigation Links - Desktop */}
          <div className="hidden md:flex items-center space-x-12 flex-1 justify-center">
            <Link href="/identify" className="text-foreground hover:text-gray-600 transition-colors font-bold text-sm tracking-wide uppercase font-gt-maru-mono">
              Find Your Matcha
            </Link>
            <Link href="/discover" className="text-foreground hover:text-gray-600 transition-colors font-bold text-sm tracking-wide uppercase font-gt-maru-mono">
              Discover
            </Link>
            <Link href="/profile" className="text-foreground hover:text-gray-600 transition-colors font-bold text-sm tracking-wide uppercase font-gt-maru-mono">
              Profile
            </Link>
          </div>

          {/* CTA Button - Desktop */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                <Button asChild variant="outline" className="border-gray-300 text-gray-700 hover:bg-gray-50 font-bold text-sm tracking-wide uppercase px-6 py-2 font-gt-maru-mono">
                  <Link href="/profile">
                    <User className="w-4 h-4 mr-2" />
                    Profile
                  </Link>
                </Button>
                <Button 
                  variant="outline" 
                  onClick={handleLogout}
                  className="border-gray-300 text-gray-700 hover:bg-gray-50 font-bold text-sm tracking-wide uppercase px-6 py-2 font-gt-maru-mono"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <Button asChild variant="outline" className="border-gray-300 text-gray-700 hover:bg-gray-50 font-bold text-sm tracking-wide uppercase px-6 py-2 font-gt-maru-mono">
                <Link href="/signup">Join the Club</Link>
              </Button>
            )}
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="absolute top-16 left-0 right-0 bg-[#F5F1EB]/95 backdrop-blur supports-[backdrop-filter]:bg-[#F5F1EB]/95 border-b shadow-lg">
            <div className="px-4 py-6 space-y-4">
              <Link 
                href="/" 
                onClick={closeMenu}
                className="block text-foreground hover:text-gray-600 transition-colors font-bold text-sm tracking-wide uppercase font-gt-maru-mono py-2"
              >
                Home
              </Link>
              <Link 
                href="/identify" 
                onClick={closeMenu}
                className="block text-foreground hover:text-gray-600 transition-colors font-bold text-sm tracking-wide uppercase font-gt-maru-mono py-2"
              >
                Find Your Matcha
              </Link>
              <Link 
                href="/discover" 
                onClick={closeMenu}
                className="block text-foreground hover:text-gray-600 transition-colors font-bold text-sm tracking-wide uppercase font-gt-maru-mono py-2"
              >
                Discover
              </Link>
              {user ? (
                <>
                  <Link 
                    href="/profile" 
                    onClick={closeMenu}
                    className="block text-foreground hover:text-gray-600 transition-colors font-bold text-sm tracking-wide uppercase font-gt-maru-mono py-2"
                  >
                    Profile
                  </Link>
                  <button 
                    onClick={handleLogout}
                    className="block text-foreground hover:text-gray-600 transition-colors font-bold text-sm tracking-wide uppercase font-gt-maru-mono py-2 w-full text-left"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link 
                    href="/login" 
                    onClick={closeMenu}
                    className="block text-foreground hover:text-gray-600 transition-colors font-bold text-sm tracking-wide uppercase font-gt-maru-mono py-2"
                  >
                    Login
                  </Link>
                  <Link 
                    href="/signup" 
                    onClick={closeMenu}
                    className="block text-foreground hover:text-gray-600 transition-colors font-bold text-sm tracking-wide uppercase font-gt-maru-mono py-2"
                  >
                    Sign Up
                  </Link>
                </>
              )}
              <div className="pt-4 border-t border-gray-300">
                <Button asChild variant="outline" className="w-full border-gray-300 text-gray-700 hover:bg-gray-50 font-bold text-sm tracking-wide uppercase font-gt-maru-mono">
                  <Link href="/signup" onClick={closeMenu}>Join the Club</Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}


