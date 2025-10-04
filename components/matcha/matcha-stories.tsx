"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { useAuth } from "@/components/auth/auth-provider"
import { auth } from "@/lib/auth-client"
import type { MatchaStory } from "@/lib/auth-client"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Switch } from "@/components/ui/switch"
import { Plus, Edit, Trash2, BookOpen, Globe, Lock, Image as ImageIcon, Tag } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface MatchaStoriesProps {
  showCreateButton?: boolean
  showUserStories?: boolean
}

export function MatchaStories({ showCreateButton = true, showUserStories = false }: MatchaStoriesProps) {
  const { user, getPublicStories, getUserStories, createStory, updateStory, deleteStory } = useAuth()
  const { toast } = useToast()
  const [stories, setStories] = useState<MatchaStory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingStory, setEditingStory] = useState<MatchaStory | null>(null)
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    image_urls: [] as string[],
    tags: [] as string[],
    is_public: true,
  })
  const [newImageUrl, setNewImageUrl] = useState("")
  const [newTag, setNewTag] = useState("")

  useEffect(() => {
    if (user) {
      loadStories()
    }
  }, [user, showUserStories])

  const loadStories = async () => {
    try {
      setLoading(true)
      let result
      
      if (showUserStories) {
        result = await getUserStories()
      } else {
        result = await getPublicStories()
      }
      
      if (result.error) {
        setError(result.error.message || "Failed to load stories")
      } else {
        setStories(result.data || [])
      }
    } catch (err) {
      setError("An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  const handleCreateStory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title.trim() || !formData.content.trim()) return

    try {
      const { data, error: createError } = await createStory({
        title: formData.title,
        content: formData.content,
        image_urls: formData.image_urls.length > 0 ? formData.image_urls : undefined,
        tags: formData.tags.length > 0 ? formData.tags : undefined,
        is_public: formData.is_public,
      })

      if (createError) {
        toast({
          title: "Error",
          description: createError.message || "Failed to create story",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Success",
          description: "Story created successfully!",
        })
        setIsCreateDialogOpen(false)
        setFormData({
          title: "",
          content: "",
          image_urls: [],
          tags: [],
          is_public: true,
        })
        loadStories()
      }
    } catch (err) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    }
  }

  const handleUpdateStory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingStory) return

    try {
      const { data, error: updateError } = await updateStory(editingStory.id, {
        title: formData.title,
        content: formData.content,
        image_urls: formData.image_urls.length > 0 ? formData.image_urls : undefined,
        tags: formData.tags.length > 0 ? formData.tags : undefined,
        is_public: formData.is_public,
      })

      if (updateError) {
        toast({
          title: "Error",
          description: updateError.message || "Failed to update story",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Success",
          description: "Story updated successfully!",
        })
        setIsEditDialogOpen(false)
        setEditingStory(null)
        setFormData({
          title: "",
          content: "",
          image_urls: [],
          tags: [],
          is_public: true,
        })
        loadStories()
      }
    } catch (err) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    }
  }

  const handleDeleteStory = async (storyId: string) => {
    try {
      const { error: deleteError } = await deleteStory(storyId)

      if (deleteError) {
        toast({
          title: "Error",
          description: deleteError.message || "Failed to delete story",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Success",
          description: "Story deleted successfully",
        })
        loadStories()
      }
    } catch (err) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    }
  }

  const openEditDialog = (story: MatchaStory) => {
    setEditingStory(story)
    setFormData({
      title: story.title,
      content: story.content,
      image_urls: story.image_urls || [],
      tags: story.tags || [],
      is_public: story.is_public,
    })
    setIsEditDialogOpen(true)
  }

  const addImageUrl = () => {
    if (newImageUrl.trim() && !formData.image_urls.includes(newImageUrl.trim())) {
      setFormData(prev => ({
        ...prev,
        image_urls: [...prev.image_urls, newImageUrl.trim()]
      }))
      setNewImageUrl("")
    }
  }

  const removeImageUrl = (index: number) => {
    setFormData(prev => ({
      ...prev,
      image_urls: prev.image_urls.filter((_, i) => i !== index)
    }))
  }

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }))
      setNewTag("")
    }
  }

  const removeTag = (index: number) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== index)
    }))
  }

  if (!user) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Matcha Stories</CardTitle>
          <CardDescription>Please sign in to view and create stories.</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (loading) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Matcha Stories</CardTitle>
          <CardDescription>Loading stories...</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {showCreateButton && (
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full bg-sky-400 hover:bg-sky-500 text-white font-gt-maru-mono">
              <Plus className="h-4 w-4 mr-2" />
              Share Story
            </Button>
          </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Share Your Matcha Story</DialogTitle>
                  <DialogDescription>
                    Tell the community about your matcha experience, discovery, or memory.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateStory} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Story Title *</Label>
                    <Input
                      id="title"
                      placeholder="Give your story a compelling title..."
                      value={formData.title}
                      onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="content">Your Story *</Label>
                    <Textarea
                      id="content"
                      placeholder="Share your matcha experience, discovery, or memory..."
                      value={formData.content}
                      onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                      required
                      rows={6}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Images (Optional)</Label>
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <Input
                          placeholder="Enter image URL"
                          value={newImageUrl}
                          onChange={(e) => setNewImageUrl(e.target.value)}
                        />
                        <Button type="button" onClick={addImageUrl} size="sm">
                          Add
                        </Button>
                      </div>
                      {formData.image_urls.length > 0 && (
                        <div className="space-y-2">
                          {formData.image_urls.map((url, index) => (
                            <div key={index} className="flex items-center gap-2">
                              <img src={url} alt="" className="w-12 h-12 object-cover rounded" />
                              <span className="flex-1 text-sm text-muted-foreground truncate">{url}</span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeImageUrl(index)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Tags (Optional)</Label>
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <Input
                          placeholder="Enter tag"
                          value={newTag}
                          onChange={(e) => setNewTag(e.target.value)}
                        />
                        <Button type="button" onClick={addTag} size="sm">
                          Add
                        </Button>
                      </div>
                      {formData.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {formData.tags.map((tag, index) => (
                            <Badge key={index} variant="secondary" className="gap-1">
                              {tag}
                              <button
                                type="button"
                                onClick={() => removeTag(index)}
                                className="ml-1 hover:text-destructive"
                              >
                                ×
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="is_public"
                      checked={formData.is_public}
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_public: checked }))}
                    />
                    <Label htmlFor="is_public">Make this story public</Label>
                  </div>

                  <Button type="submit" className="w-full">
                    Share Story
                  </Button>
                </form>
              </DialogContent>
        </Dialog>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {stories.length === 0 ? (
        <div className="text-center py-8">
          <BookOpen className="h-12 w-12 text-sky-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2 text-gray-900 font-system-ui">No stories yet</h3>
          <p className="text-gray-600 text-sm mb-4 font-aktiv-grotesk">
            {showUserStories
              ? "Start sharing your matcha experiences by writing your first story."
              : "Be the first to share a matcha story with the community!"
            }
          </p>
          {showCreateButton && (
            <Button onClick={() => setIsCreateDialogOpen(true)} className="bg-sky-400 hover:bg-sky-500 text-white font-gt-maru-mono">
              <Plus className="h-4 w-4 mr-2" />
              Share First Story
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {stories.map((story) => (
            <Card key={story.id} className="relative border-0 shadow-sm bg-white/60 backdrop-blur-sm">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={story.user?.avatar_url} />
                      <AvatarFallback className="text-xs">
                        {story.user?.name?.charAt(0)?.toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-normal text-sm">
                          {story.user?.name || "Anonymous"}
                        </h4>
                        <Badge variant={story.is_public ? "default" : "secondary"} className="text-xs">
                          {story.is_public ? (
                            <>
                              <Globe className="h-3 w-3 mr-1" />
                              Public
                            </>
                          ) : (
                            <>
                              <Lock className="h-3 w-3 mr-1" />
                              Private
                            </>
                          )}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(story.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  
                  {user.id === story.user_id && (
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditDialog(story)}
                        className="h-6 w-6 p-0"
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteStory(story.id)}
                        className="h-6 w-6 p-0"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </div>
                
                <h5 className="font-normal text-sm text-purple-800 mb-2 line-clamp-2">{story.title}</h5>
                
                <p className="text-xs text-gray-600 line-clamp-3 mb-3">{story.content}</p>

                {story.image_urls && story.image_urls.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    {story.image_urls.slice(0, 2).map((url, index) => (
                      <div key={index} className="aspect-video bg-muted rounded-lg overflow-hidden">
                        <img
                          src={url}
                          alt={`Story image ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {story.tags && story.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {story.tags.slice(0, 3).map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        <Tag className="h-2 w-2 mr-1" />
                        {tag}
                      </Badge>
                    ))}
                    {story.tags.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{story.tags.length - 3} more
                      </Badge>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Story</DialogTitle>
            <DialogDescription>
              Update your matcha story.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateStory} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="editTitle">Story Title *</Label>
              <Input
                id="editTitle"
                placeholder="Give your story a compelling title..."
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="editContent">Your Story *</Label>
              <Textarea
                id="editContent"
                placeholder="Share your matcha experience, discovery, or memory..."
                value={formData.content}
                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                required
                rows={6}
              />
            </div>

            <div className="space-y-2">
              <Label>Images (Optional)</Label>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter image URL"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                  />
                  <Button type="button" onClick={addImageUrl} size="sm">
                    Add
                  </Button>
                </div>
                {formData.image_urls.length > 0 && (
                  <div className="space-y-2">
                    {formData.image_urls.map((url, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <img src={url} alt="" className="w-12 h-12 object-cover rounded" />
                        <span className="flex-1 text-sm text-muted-foreground truncate">{url}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeImageUrl(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Tags (Optional)</Label>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter tag"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                  />
                  <Button type="button" onClick={addTag} size="sm">
                    Add
                  </Button>
                </div>
                {formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="gap-1">
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeTag(index)}
                          className="ml-1 hover:text-destructive"
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="editIsPublic"
                checked={formData.is_public}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_public: checked }))}
              />
              <Label htmlFor="editIsPublic">Make this story public</Label>
            </div>

            <div className="flex gap-2">
              <Button type="submit" className="flex-1">
                Update Story
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditDialogOpen(false)}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
