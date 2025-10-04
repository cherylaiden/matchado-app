import { Suspense } from "react"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { ProfileForm } from "@/components/profile/profile-form"
import { MatchaShelf } from "@/components/matcha/matcha-shelf"
import { MatchaReviews } from "@/components/matcha/matcha-reviews"
import { MatchaStories } from "@/components/matcha/matcha-stories"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, MessageSquare, BookOpen as StoriesIcon, User, Heart, Star, Calendar } from "lucide-react"

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-[#F5F1EB] relative">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-50"
          style={{
            backgroundImage: "url('/profile-background-pic.jpg')"
          }}
        ></div>
        
        {/* Content Overlay */}
        <div className="relative z-10">
          <div className="container mx-auto pt-16 pb-8 px-4">

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:gap-8 max-w-7xl mx-auto">
            
            {/* Left Column - Profile Only */}
            <div className="space-y-8">
              {/* Profile Section */}
              <div className="relative">
                <Card className="overflow-hidden border-2 border-[#B8A796]/30 shadow-xl bg-white/80 backdrop-blur-sm rounded-2xl">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#91C059]/10 to-[#B8A796]/10"></div>
                  <CardContent className="relative p-8">
                    <Suspense fallback={
                      <div className="flex items-center justify-center py-12">
                        <div className="text-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mx-auto mb-4"></div>
                          <p className="text-muted-foreground">Loading profile...</p>
                        </div>
                      </div>
                    }>
                      <ProfileForm />
                    </Suspense>
                  </CardContent>
                </Card>

                {/* Profile Stats */}
                <div className="grid grid-cols-3 gap-3 sm:gap-4 mt-6">
                  <Card className="text-center p-4 bg-white/60 backdrop-blur-sm border-2 border-[#B8A796]/20 shadow-lg rounded-xl">
                    <div className="flex flex-col items-center space-y-2">
                      <div className="p-3 rounded-full bg-[#91C059]/20">
                        <Heart className="h-6 w-6 text-[#91C059]" />
                      </div>
                      <div className="text-2xl font-bold text-[#91C059] font-system-ui">0</div>
                      <div className="text-sm text-gray-600 font-aktiv-grotesk">Favorites</div>
                    </div>
                  </Card>
                  <Card className="text-center p-4 bg-white/60 backdrop-blur-sm border-2 border-[#B8A796]/20 shadow-lg rounded-xl">
                    <div className="flex flex-col items-center space-y-2">
                      <div className="p-3 rounded-full bg-[#B8A796]/20">
                        <Star className="h-6 w-6 text-[#B8A796]" />
                      </div>
                      <div className="text-2xl font-bold text-[#B8A796] font-system-ui">0</div>
                      <div className="text-sm text-gray-600 font-aktiv-grotesk">Reviews</div>
                    </div>
                  </Card>
                  <Card className="text-center p-4 bg-white/60 backdrop-blur-sm border-2 border-[#B8A796]/20 shadow-lg rounded-xl">
                    <div className="flex flex-col items-center space-y-2">
                      <div className="p-3 rounded-full bg-sky-400/20">
                        <Calendar className="h-6 w-6 text-sky-400" />
                      </div>
                      <div className="text-2xl font-bold text-sky-400 font-system-ui">0</div>
                      <div className="text-sm text-gray-600 font-aktiv-grotesk">Stories</div>
                    </div>
                  </Card>
                </div>
              </div>
            </div>

            {/* Right Column - Matcha Shelf, Reviews & Stories */}
            <div className="space-y-8">
              {/* Matcha Shelf Section */}
              <Card className="overflow-hidden border-2 border-[#B8A796]/30 shadow-xl bg-white/80 backdrop-blur-sm rounded-2xl">
                <div className="absolute inset-0 bg-gradient-to-br from-[#91C059]/10 to-[#B8A796]/10"></div>
                <CardContent className="relative p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 rounded-lg bg-[#91C059]/20">
                      <BookOpen className="h-6 w-6 text-[#91C059]" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 font-system-ui">My Matcha Shelf</h2>
                      <p className="text-gray-600 font-aktiv-grotesk">Your personal collection</p>
                    </div>
                  </div>
                  <Suspense fallback={
                    <div className="flex items-center justify-center py-12">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500 mx-auto mb-4"></div>
                        <p className="text-muted-foreground">Loading shelf...</p>
                      </div>
                    </div>
                  }>
                    <MatchaShelf />
                  </Suspense>
                </CardContent>
              </Card>

              {/* Reviews Section */}
              <Card className="overflow-hidden border-2 border-[#B8A796]/30 shadow-xl bg-white/80 backdrop-blur-sm rounded-2xl">
                <div className="absolute inset-0 bg-gradient-to-br from-[#B8A796]/10 to-[#91C059]/10"></div>
                <CardContent className="relative p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 rounded-lg bg-[#B8A796]/20">
                      <MessageSquare className="h-6 w-6 text-[#B8A796]" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 font-system-ui">My Reviews</h2>
                      <p className="text-gray-600 font-aktiv-grotesk">Share your matcha experiences</p>
                    </div>
                  </div>
                  <Suspense fallback={
                    <div className="flex items-center justify-center py-12">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500 mx-auto mb-4"></div>
                        <p className="text-muted-foreground">Loading reviews...</p>
                      </div>
                    </div>
                  }>
                    <MatchaReviews showCreateButton={false} />
                  </Suspense>
                </CardContent>
              </Card>

              {/* Stories Section */}
              <Card className="overflow-hidden border-2 border-[#B8A796]/30 shadow-xl bg-white/80 backdrop-blur-sm rounded-2xl">
                <div className="absolute inset-0 bg-gradient-to-br from-sky-400/10 to-[#B8A796]/10"></div>
                <CardContent className="relative p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 rounded-lg bg-sky-400/20">
                      <StoriesIcon className="h-6 w-6 text-sky-400" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 font-system-ui">My Stories</h2>
                      <p className="text-gray-600 font-aktiv-grotesk">Share your matcha memories</p>
                    </div>
                  </div>
                  <Suspense fallback={
                    <div className="flex items-center justify-center py-12">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto mb-4"></div>
                        <p className="text-muted-foreground">Loading stories...</p>
                      </div>
                    </div>
                  }>
                    <MatchaStories showUserStories={true} />
                  </Suspense>
                </CardContent>
              </Card>
            </div>
          </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
