import { redirect } from "next/navigation"
import { serverAuth } from "@/lib/auth-server"
import { ProfileForm } from "@/components/profile/profile-form"

export default async function EditProfilePage() {
  const { user: authUser } = await serverAuth.getUser()

  if (!authUser) {
    redirect("/login")
  }

  const { user: profile } = await serverAuth.getUserProfile(authUser.id)

  if (!profile) {
    redirect("/login")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-serif text-foreground mb-2">Edit Profile</h1>
          <p className="text-muted-foreground">Update your information and preferences</p>
        </div>
        <ProfileForm />
      </div>
    </div>
  )
}
