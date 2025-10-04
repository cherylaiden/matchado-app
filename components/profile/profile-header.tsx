import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import type { User } from "@/lib/auth-client"

interface ProfileHeaderProps {
  user: User
  isOwnProfile?: boolean
}

export function ProfileHeader({ user, isOwnProfile = false }: ProfileHeaderProps) {
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const joinDate = new Date(user.created_at).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
  })

  return (
    <Card className="w-full">
      <CardContent className="pt-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <Avatar className="w-24 h-24">
            <AvatarImage src={user.avatar_url || ""} alt={user.name || "User"} />
            <AvatarFallback className="text-2xl bg-primary/10 text-primary">
              {user.name ? getInitials(user.name) : "U"}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 text-center sm:text-left space-y-2">
            <h1 className="text-3xl font-serif text-foreground">{user.name || "Matcha Enthusiast"}</h1>
            <p className="text-muted-foreground">{user.email}</p>
            <p className="text-sm text-muted-foreground">Member since {joinDate}</p>

            {isOwnProfile && (
              <div className="pt-4">
                <Button asChild>
                  <Link href="/profile/edit">Edit Profile</Link>
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Profile Stats - Placeholder for future features */}
        <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">0</div>
            <div className="text-sm text-muted-foreground">Reviews</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-secondary">0</div>
            <div className="text-sm text-muted-foreground">Favorites</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-accent">0</div>
            <div className="text-sm text-muted-foreground">Recipes</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
