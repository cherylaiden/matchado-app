"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { Star, Plus, Edit, Trash2, BookOpen } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { MatchaShelfItem } from "@/lib/auth-client"

export function MatchaShelf() {
  const { user, getShelf, addToShelf, removeFromShelf, updateShelfItem } = useAuth()
  const { toast } = useToast()
  const [shelfItems, setShelfItems] = useState<MatchaShelfItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<MatchaShelfItem | null>(null)
  const [formData, setFormData] = useState({
    productId: "",
    notes: "",
    rating: 0,
  })

  useEffect(() => {
    if (user) {
      loadShelf()
    }
  }, [user])

  const loadShelf = async () => {
    try {
      setLoading(true)
      const { data, error: shelfError } = await getShelf()
      
      if (shelfError) {
        setError(shelfError.message || "Failed to load shelf")
      } else {
        setShelfItems(data || [])
      }
    } catch (err) {
      setError("An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  const handleAddToShelf = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.productId.trim()) return

    try {
      const { data, error: addError } = await addToShelf(
        formData.productId,
        formData.notes || undefined,
        formData.rating || undefined
      )

      if (addError) {
        toast({
          title: "Error",
          description: addError.message || "Failed to add to shelf",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Success",
          description: "Added to your matcha shelf!",
        })
        setIsAddDialogOpen(false)
        setFormData({ productId: "", notes: "", rating: 0 })
        loadShelf()
      }
    } catch (err) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    }
  }

  const handleUpdateShelfItem = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingItem) return

    try {
      const { data, error: updateError } = await updateShelfItem(editingItem.id, {
        notes: formData.notes || undefined,
        rating: formData.rating || undefined,
      })

      if (updateError) {
        toast({
          title: "Error",
          description: updateError.message || "Failed to update shelf item",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Success",
          description: "Shelf item updated!",
        })
        setIsEditDialogOpen(false)
        setEditingItem(null)
        setFormData({ productId: "", notes: "", rating: 0 })
        loadShelf()
      }
    } catch (err) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    }
  }

  const handleRemoveFromShelf = async (shelfItemId: string) => {
    try {
      const { error: removeError } = await removeFromShelf(shelfItemId)

      if (removeError) {
        toast({
          title: "Error",
          description: removeError.message || "Failed to remove from shelf",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Success",
          description: "Removed from shelf",
        })
        loadShelf()
      }
    } catch (err) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    }
  }

  const openEditDialog = (item: MatchaShelfItem) => {
    setEditingItem(item)
    setFormData({
      productId: item.product_id,
      notes: item.notes || "",
      rating: item.rating || 0,
    })
    setIsEditDialogOpen(true)
  }

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
        }`}
      />
    ))
  }

  if (!user) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Matcha Shelf</CardTitle>
          <CardDescription>Please sign in to view your matcha shelf.</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (loading) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Matcha Shelf</CardTitle>
          <CardDescription>Loading your matcha collection...</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogTrigger asChild>
          <Button className="w-full bg-[#91C059] hover:bg-[#7BA04A] text-white font-gt-maru-mono">
            <Plus className="h-4 w-4 mr-2" />
            Add to Shelf
          </Button>
        </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add to Matcha Shelf</DialogTitle>
                <DialogDescription>
                  Add a new matcha powder to your personal collection.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddToShelf} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="productId">Product ID</Label>
                  <Input
                    id="productId"
                    placeholder="Enter product ID"
                    value={formData.productId}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, productId: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    placeholder="Your thoughts about this matcha..."
                    value={formData.notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rating">Rating</Label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Button
                        key={star}
                        type="button"
                        variant={formData.rating >= star ? "default" : "outline"}
                        size="sm"
                        onClick={() => setFormData(prev => ({ ...prev, rating: star }))}
                      >
                        <Star className="h-4 w-4" />
                      </Button>
                    ))}
                  </div>
                </div>
                <Button type="submit" className="w-full">
                  Add to Shelf
                </Button>
              </form>
        </DialogContent>
      </Dialog>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {shelfItems.length === 0 ? (
        <div className="text-center py-8">
          <BookOpen className="h-12 w-12 text-[#91C059] mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2 text-gray-900 font-system-ui">Your shelf is empty</h3>
          <p className="text-gray-600 text-sm mb-4 font-aktiv-grotesk">
            Start building your matcha collection by adding your favorite powders.
          </p>
          <Button onClick={() => setIsAddDialogOpen(true)} className="bg-[#91C059] hover:bg-[#7BA04A] text-white font-gt-maru-mono">
            <Plus className="h-4 w-4 mr-2" />
            Add Your First Matcha
          </Button>
        </div>
      ) : (
        <div className="grid gap-3 grid-cols-1 max-h-96 overflow-y-auto">
          {shelfItems.map((item) => (
            <Card key={item.id} className="relative border-0 shadow-sm bg-white/60 backdrop-blur-sm">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  {item.product?.image_url && (
                    <div className="w-16 h-16 bg-muted rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={item.product.image_url}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-normal text-sm text-green-800 truncate">
                          {item.product?.name || "Unknown Product"}
                        </h4>
                        <p className="text-xs text-green-600/80">
                          {item.product?.brand || "Unknown Brand"}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditDialog(item)}
                          className="h-6 w-6 p-0"
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveFromShelf(item.id)}
                          className="h-6 w-6 p-0"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    
                    {item.rating && item.rating > 0 && (
                      <div className="flex items-center gap-1 mb-2">
                        {renderStars(item.rating)}
                        <span className="text-xs text-muted-foreground ml-1">
                          {item.rating}/5
                        </span>
                      </div>
                    )}

                    {item.notes && (
                      <p className="text-xs text-gray-600 line-clamp-2 mb-2">{item.notes}</p>
                    )}

                    <div className="text-xs text-gray-500">
                      Added {new Date(item.added_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Shelf Item</DialogTitle>
            <DialogDescription>
              Update your notes and rating for this matcha powder.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateShelfItem} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="editNotes">Notes</Label>
              <Textarea
                id="editNotes"
                placeholder="Your thoughts about this matcha..."
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="editRating">Rating</Label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Button
                    key={star}
                    type="button"
                    variant={formData.rating >= star ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFormData(prev => ({ ...prev, rating: star }))}
                  >
                    <Star className="h-4 w-4" />
                  </Button>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" className="flex-1">
                Update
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
