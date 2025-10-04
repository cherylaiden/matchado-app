"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { LogOut, Camera, Edit } from "lucide-react"
import { useRouter } from "next/navigation"

export function ProfileForm() {
  const { user, loading: authLoading, updateProfile, signOut } = useAuth()
  const { toast } = useToast()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [formData, setFormData] = useState({
    name: "",
    avatar_url: "",
    username: "",
  })
  const [showUrlInput, setShowUrlInput] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editFormData, setEditFormData] = useState({
    username: "",
    email: "",
  })

  useEffect(() => {
    if (user) {
      const displayName = user.user_metadata?.name || ""
      const username = displayName.toLowerCase().replace(/\s+/g, '') || user.email?.split('@')[0]?.toLowerCase() || "matchaenthusiast"
      setFormData({
        name: displayName,
        avatar_url: user.user_metadata?.avatar_url || "",
        username: username,
      })
      setEditFormData({
        username: username,
        email: user.email || "",
      })
    }
  }, [user])

  // Show loading state while auth is initializing
  if (authLoading) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Loading Profile...</CardTitle>
          <CardDescription>Please wait while we load your profile information.</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  // Show sign-in prompt if no user
  if (!user) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Please sign in to view and edit your profile.</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSuccess("")

    try {
      const { data, error: updateError } = await updateProfile({
        name: formData.name,
        avatar_url: formData.avatar_url,
      })

      if (updateError) {
        setError(updateError.message || "Failed to update profile")
      } else {
        setSuccess("Profile updated successfully!")
        setShowUrlInput(false)
        toast({
          title: "Success",
          description: "Your profile has been updated.",
        })
      }
    } catch (err) {
      setError("An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleLogout = async () => {
    await signOut()
    router.push("/")
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSuccess("")

    try {
      const { data, error: updateError } = await updateProfile({
        name: editFormData.username,
        avatar_url: formData.avatar_url,
      })

      if (updateError) {
        setError(updateError.message || "Failed to update profile")
      } else {
        setSuccess("Profile updated successfully!")
        setFormData(prev => ({ ...prev, username: editFormData.username }))
        setIsEditDialogOpen(false)
        toast({
          title: "Success",
          description: "Your profile has been updated.",
        })
      }
    } catch (err) {
      setError("An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert>
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      {/* Profile Header */}
      <div className="text-center space-y-4">
        <div className="relative inline-block">
          <Avatar className="h-24 w-24 mx-auto ring-4 ring-white shadow-xl">
            <AvatarImage src={formData.avatar_url || user.user_metadata?.avatar_url} />
            <AvatarFallback className="text-2xl bg-gradient-to-br from-[#91C059] to-[#B8A796] text-white">
              {formData.name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <button
            type="button"
            onClick={() => setShowUrlInput(!showUrlInput)}
            className="absolute -bottom-1 -right-1 bg-[#91C059] hover:bg-[#7BA04A] text-white rounded-full p-2 shadow-lg border-2 border-white transition-colors"
          >
            <Camera className="h-4 w-4" />
          </button>
        </div>
        <div>
          <div className="text-3xl font-bold text-gray-900 font-system-ui text-center">
            @{formData.username || "username"}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Avatar Section */}
        {showUrlInput && (
          <div className="space-y-4">
            <Label className="text-sm font-normal text-gray-700">Profile Picture URL</Label>
            <div className="flex items-center space-x-4">
              <Input
                type="url"
                placeholder="Enter image URL"
                value={formData.avatar_url}
                onChange={(e) => handleInputChange("avatar_url", e.target.value)}
                disabled={loading}
                className="flex-1"
              />
            </div>
            <p className="text-xs text-gray-500">
              Enter a URL to your profile picture
            </p>
          </div>
        )}



        <div className="flex gap-3">
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogTrigger asChild>
              <Button type="button" className="flex-1 bg-[#91C059] hover:bg-[#7BA04A] text-white font-gt-maru-mono">
                <Edit className="w-4 h-4 mr-2" />
                Update Profile
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Update Profile</DialogTitle>
                <DialogDescription>
                  Update your username and email address.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="editUsername">Username</Label>
                  <Input
                    id="editUsername"
                    type="text"
                    placeholder="Enter username"
                    value={editFormData.username}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, username: e.target.value.toLowerCase().replace(/\s+/g, '') }))}
                    disabled={loading}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editEmail">Email</Label>
                  <Input
                    id="editEmail"
                    type="email"
                    placeholder="Enter email"
                    value={editFormData.email}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, email: e.target.value }))}
                    disabled={loading}
                    required
                  />
                </div>
                <div className="flex gap-2">
                  <Button type="submit" className="flex-1 bg-[#91C059] hover:bg-[#7BA04A] text-white font-gt-maru-mono" disabled={loading}>
                    {loading ? "Saving..." : "Save Changes"}
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsEditDialogOpen(false)}
                    className="flex-1 border-[#B8A796] text-[#B8A796] hover:bg-[#B8A796] hover:text-white font-gt-maru-mono"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
          <Button 
            type="button" 
            variant="outline" 
            onClick={handleLogout}
            className="px-6 border-[#B8A796] text-[#B8A796] hover:bg-[#B8A796] hover:text-white font-gt-maru-mono"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </form>
    </div>
  )
}
