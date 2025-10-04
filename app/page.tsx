"use client"

import { Button } from "@/components/ui/button"
import { BestSellersSection } from "@/components/shop/best-sellers-section"
import Link from "next/link"

export default function Page() {
  return (
    <div className="min-h-screen bg-[#F5F1EB]">
      {/* Hero Section */}
      <section className="relative overflow-hidden min-h-screen flex items-center">
        <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover z-0">
          <source src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/sisters%20matcha%20banner%20video-q6rovuc4ugrXngMusXaYEB3IDegVbf.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-black/40 z-10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32 z-20">
          <div className="text-center space-y-8">
            <h1 className="text-white font-system-ui text-5xl lg:text-7xl font-bold tracking-tight text-balance">
              Discover the way of
              <span className="block text-[#91C059]">matcha</span>
            </h1>
            <p className="text-xl text-white/90 max-w-2xl mx-auto leading-relaxed font-normal font-aktiv-grotesk">
              Discover the regions, stories, and flavors that shape every cup of matcha
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button
                asChild
                variant="outline"
                className="bg-transparent text-white border-white/50 hover:bg-white/10 px-8 py-3 rounded-lg font-bold tracking-wide uppercase transition-colors text-lg font-gt-maru-mono"
              >
                <Link href="/signup">Start Exploring</Link>
              </Button>
              <Button
                asChild
                variant="secondary"
                className="bg-white/20 backdrop-blur-sm text-white border border-white/30 px-8 py-3 rounded-lg font-bold tracking-wide uppercase hover:bg-white/30 transition-colors text-lg font-gt-maru-mono"
              >
                <Link href="/identify">Find Your Matcha</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-gradient-to-b from-[#F5F1EB] to-[#F0E8DD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6 text-balance font-system-ui">
              Your Matcha Journey Begins Here
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto font-normal leading-relaxed font-aktiv-grotesk">
              From the fields to your cup, uncover the craft and character of matcha.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Find Your Matcha Card */}
            <div className="relative overflow-hidden rounded-2xl border-2 border-[#B8A796] p-4 group cursor-pointer transition-all duration-300 hover:scale-105">
              <div className="relative aspect-[3/4] bg-cover bg-center rounded-xl border border-[#B8A796]" style={{ backgroundImage: 'url("/homepage-identify-pic.jpg")' }}>
                <div className="absolute inset-0 bg-black/40 rounded-xl group-hover:bg-black/20 transition-all duration-300" />
                <div className="absolute bottom-6 left-6 text-white">
                  <h3 className="text-2xl font-bold mb-2 font-system-ui">Find Your Matcha</h3>
                  <p className="text-white/90 text-sm mb-4 max-w-xs font-aktiv-grotesk">
                    Snap a tin and reveal its origin, flavor notes, and story.
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold tracking-widest uppercase font-gt-maru-mono">THE PRODUCT</span>
                    <div className="w-8 h-8 border border-white/50 rounded-lg flex items-center justify-center">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Share Your Taste Card */}
            <div className="relative overflow-hidden rounded-2xl border-2 border-[#B8A796] p-4 group cursor-pointer transition-all duration-300 hover:scale-105">
              <div className="relative aspect-[3/4] bg-cover bg-center rounded-xl border border-[#B8A796]" style={{ backgroundImage: 'url("/homepage-share-pic.jpg")' }}>
                <div className="absolute inset-0 bg-black/40 rounded-xl group-hover:bg-black/20 transition-all duration-300" />
                <div className="absolute bottom-6 left-6 text-white">
                  <h3 className="text-2xl font-bold mb-2 font-system-ui">Share Your Taste</h3>
                  <p className="text-white/90 text-sm mb-4 max-w-xs font-aktiv-grotesk">
                    Join others in rating and reviewing. Every sip adds to our collective palate.
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold tracking-widest uppercase font-gt-maru-mono">THE IMPACT</span>
                    <div className="w-8 h-8 border border-white/50 rounded-lg flex items-center justify-center">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Shop With Confidence Card */}
            <div className="relative overflow-hidden rounded-2xl border-2 border-[#B8A796] p-4 group cursor-pointer transition-all duration-300 hover:scale-105">
              <div className="relative aspect-[3/4] bg-cover bg-center rounded-xl border border-[#B8A796]" style={{ backgroundImage: 'url("/homepage-shop-pic.jpg")' }}>
                <div className="absolute inset-0 bg-black/40 rounded-xl group-hover:bg-black/20 transition-all duration-300" />
                <div className="absolute bottom-6 left-6 text-white">
                  <h3 className="text-2xl font-bold mb-2 font-system-ui">Shop With Confidence</h3>
                  <p className="text-white/90 text-sm mb-4 max-w-xs font-aktiv-grotesk">
                    Discover trusted places to purchase the matcha you love, curated by community wisdom.
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold tracking-widest uppercase font-gt-maru-mono">THE SOLUTION</span>
                    <div className="w-8 h-8 border border-white/50 rounded-lg flex items-center justify-center">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Best Sellers Section */}
      <BestSellersSection />

      {/* Newsletter Section */}
      <section className="py-24 bg-gradient-to-b from-[#F0E8DD] to-[#F5F1EB]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl border-2 border-[#B8A796]/30 p-12 text-center shadow-xl">
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6 text-balance font-gt-maru-mono tracking-wide">
              Discover your perfect matcha
            </h2>
            <p className="text-gray-600 text-lg font-normal leading-relaxed mb-8 max-w-2xl mx-auto font-gt-maru-mono">
              get exclusive tasting notes, brewing guides, and first access to new matcha discoveries.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Email@example.com"
                className="flex-1 px-6 py-4 rounded-full border-2 border-gray-300 focus:border-[#91C059] focus:outline-none transition-colors text-gray-900 placeholder-gray-400 font-gt-maru-mono h-12"
              />
              <Button className="bg-sky-400 text-white hover:bg-sky-500 transition-colors px-8 py-4 rounded-full font-bold text-sm tracking-wide uppercase font-gt-maru-mono h-12">
                sign me up
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
