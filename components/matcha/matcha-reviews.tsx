"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Star, Plus, Edit, Trash2, MessageSquare, ThumbsUp } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { MatchaReview } from "@/lib/auth-client"

interface MatchaReviewsProps {
  productId?: string
  showCreateButton?: boolean
}

export function MatchaReviews({ productId, showCreateButton = true }: MatchaReviewsProps) {
  const { user, getProductReviews, getUserReviews, createReview, updateReview, deleteReview } = useAuth()
  const { toast } = useToast()
  const [reviews, setReviews] = useState<MatchaReview[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingReview, setEditingReview] = useState<MatchaReview | null>(null)
  const [formData, setFormData] = useState({
    rating: 0,
    title: "",
    review_text: "",
    flavor_score: 0,
    quality_score: 0,
    value_score: 0,
  })

  useEffect(() => {
    if (user) {
      loadReviews()
    }
  }, [user, productId])

  const loadReviews = async () => {
    try {
      setLoading(true)
      let result
      
      if (productId) {
        result = await getProductReviews(productId)
      } else {
        result = await getUserReviews()
      }
      
      if (result.error) {
        setError(result.error.message || "Failed to load reviews")
      } else {
        setReviews(result.data || [])
      }
    } catch (err) {
      setError("An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  const handleCreateReview = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!productId || !formData.review_text.trim() || formData.rating === 0) return

    try {
      const { data, error: createError } = await createReview(productId, {
        rating: formData.rating,
        title: formData.title || undefined,
        review_text: formData.review_text,
        flavor_score: formData.flavor_score || undefined,
        quality_score: formData.quality_score || undefined,
        value_score: formData.value_score || undefined,
      })

      if (createError) {
        toast({
          title: "Error",
          description: createError.message || "Failed to create review",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Success",
          description: "Review created successfully!",
        })
        setIsCreateDialogOpen(false)
        setFormData({
          rating: 0,
          title: "",
          review_text: "",
          flavor_score: 0,
          quality_score: 0,
          value_score: 0,
        })
        loadReviews()
      }
    } catch (err) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    }
  }

  const handleUpdateReview = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingReview) return

    try {
      const { data, error: updateError } = await updateReview(editingReview.id, {
        rating: formData.rating,
        title: formData.title || undefined,
        review_text: formData.review_text,
        flavor_score: formData.flavor_score || undefined,
        quality_score: formData.quality_score || undefined,
        value_score: formData.value_score || undefined,
      })

      if (updateError) {
        toast({
          title: "Error",
          description: updateError.message || "Failed to update review",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Success",
          description: "Review updated successfully!",
        })
        setIsEditDialogOpen(false)
        setEditingReview(null)
        setFormData({
          rating: 0,
          title: "",
          review_text: "",
          flavor_score: 0,
          quality_score: 0,
          value_score: 0,
        })
        loadReviews()
      }
    } catch (err) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    }
  }

  const handleDeleteReview = async (reviewId: string) => {
    try {
      const { error: deleteError } = await deleteReview(reviewId)

      if (deleteError) {
        toast({
          title: "Error",
          description: deleteError.message || "Failed to delete review",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Success",
          description: "Review deleted successfully",
        })
        loadReviews()
      }
    } catch (err) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    }
  }

  const openEditDialog = (review: MatchaReview) => {
    setEditingReview(review)
    setFormData({
      rating: review.rating,
      title: review.title || "",
      review_text: review.review_text,
      flavor_score: review.flavor_score || 0,
      quality_score: review.quality_score || 0,
      value_score: review.value_score || 0,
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

  const renderScoreBar = (score: number, label: string) => {
    return (
      <div className="space-y-1">
        <div className="flex justify-between text-sm">
          <span>{label}</span>
          <span>{score}/5</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-primary h-2 rounded-full transition-all duration-300"
            style={{ width: `${(score / 5) * 100}%` }}
          />
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Reviews</CardTitle>
          <CardDescription>Please sign in to view and create reviews.</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (loading) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Reviews</CardTitle>
          <CardDescription>Loading reviews...</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {showCreateButton && productId && (
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full bg-[#B8A796] hover:bg-[#A6967F] text-white font-gt-maru-mono">
              <Plus className="h-4 w-4 mr-2" />
              Write Review
            </Button>
          </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Write a Review</DialogTitle>
                  <DialogDescription>
                    Share your thoughts about this matcha powder.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateReview} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="rating">Overall Rating *</Label>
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
                  
                  <div className="space-y-2">
                    <Label htmlFor="title">Review Title</Label>
                    <Input
                      id="title"
                      placeholder="Summarize your experience..."
                      value={formData.title}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="review_text">Review *</Label>
                    <Textarea
                      id="review_text"
                      placeholder="Share your detailed thoughts about this matcha..."
                      value={formData.review_text}
                      onChange={(e) => setFormData(prev => ({ ...prev, review_text: e.target.value }))}
                      required
                      rows={4}
                    />
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h4 className="font-normal">Detailed Scores</h4>
                    
                    <div className="space-y-2">
                      <Label htmlFor="flavor_score">Flavor Score</Label>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((score) => (
                          <Button
                            key={score}
                            type="button"
                            variant={formData.flavor_score >= score ? "default" : "outline"}
                            size="sm"
                            onClick={() => setFormData(prev => ({ ...prev, flavor_score: score }))}
                          >
                            {score}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="quality_score">Quality Score</Label>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((score) => (
                          <Button
                            key={score}
                            type="button"
                            variant={formData.quality_score >= score ? "default" : "outline"}
                            size="sm"
                            onClick={() => setFormData(prev => ({ ...prev, quality_score: score }))}
                          >
                            {score}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="value_score">Value Score</Label>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((score) => (
                          <Button
                            key={score}
                            type="button"
                            variant={formData.value_score >= score ? "default" : "outline"}
                            size="sm"
                            onClick={() => setFormData(prev => ({ ...prev, value_score: score }))}
                          >
                            {score}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <Button type="submit" className="w-full">
                    Submit Review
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

      {reviews.length === 0 ? (
        <div className="text-center py-8">
          <MessageSquare className="h-12 w-12 text-[#B8A796] mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2 text-gray-900 font-system-ui">No reviews yet</h3>
          <p className="text-gray-600 text-sm mb-4 font-aktiv-grotesk">
            {productId 
              ? "Be the first to review this matcha powder!"
              : "Start sharing your matcha experiences by writing your first review."
            }
          </p>
          {productId && (
            <Button onClick={() => setIsCreateDialogOpen(true)} className="bg-[#B8A796] hover:bg-[#A6967F] text-white font-gt-maru-mono">
              <Plus className="h-4 w-4 mr-2" />
              Write First Review
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {reviews.map((review) => (
            <Card key={review.id} className="relative border-0 shadow-sm bg-white/60 backdrop-blur-sm">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={review.user?.avatar_url} />
                      <AvatarFallback className="text-xs">
                        {review.user?.name?.charAt(0)?.toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-normal text-sm">
                          {review.user?.name || "Anonymous"}
                        </h4>
                        {review.product && (
                          <Badge variant="secondary" className="text-xs">
                            {review.product.name}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          {renderStars(review.rating)}
                          <span>{review.rating}/5</span>
                        </div>
                        <span>•</span>
                        <span>{new Date(review.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  
                  {user.id === review.user_id && (
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditDialog(review)}
                        className="h-8 w-8 p-0"
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteReview(review.id)}
                        className="h-8 w-8 p-0"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </div>
                
                {review.title && (
                  <h5 className="font-normal text-sm mb-2 text-amber-800">{review.title}</h5>
                )}
                
                <p className="text-sm text-gray-600 line-clamp-3">{review.review_text}</p>

                {(review.flavor_score || review.quality_score || review.value_score) && (
                  <div className="space-y-2 pt-3 mt-3 border-t border-amber-200">
                    <h6 className="font-normal text-xs text-amber-700">Detailed Scores</h6>
                    <div className="grid grid-cols-3 gap-2">
                      {review.flavor_score && renderScoreBar(review.flavor_score, "Flavor")}
                      {review.quality_score && renderScoreBar(review.quality_score, "Quality")}
                      {review.value_score && renderScoreBar(review.value_score, "Value")}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Review</DialogTitle>
            <DialogDescription>
              Update your review for this matcha powder.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateReview} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="editRating">Overall Rating *</Label>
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
            
            <div className="space-y-2">
              <Label htmlFor="editTitle">Review Title</Label>
              <Input
                id="editTitle"
                placeholder="Summarize your experience..."
                value={formData.title}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="editReviewText">Review *</Label>
              <Textarea
                id="editReviewText"
                placeholder="Share your detailed thoughts about this matcha..."
                value={formData.review_text}
                onChange={(e) => setFormData(prev => ({ ...prev, review_text: e.target.value }))}
                required
                rows={4}
              />
            </div>

            <Separator />

            <div className="space-y-4">
              <h4 className="font-normal">Detailed Scores</h4>
              
              <div className="space-y-2">
                <Label htmlFor="editFlavorScore">Flavor Score</Label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((score) => (
                    <Button
                      key={score}
                      type="button"
                      variant={formData.flavor_score >= score ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFormData(prev => ({ ...prev, flavor_score: score }))}
                    >
                      {score}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="editQualityScore">Quality Score</Label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((score) => (
                    <Button
                      key={score}
                      type="button"
                      variant={formData.quality_score >= score ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFormData(prev => ({ ...prev, quality_score: score }))}
                    >
                      {score}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="editValueScore">Value Score</Label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((score) => (
                    <Button
                      key={score}
                      type="button"
                      variant={formData.value_score >= score ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFormData(prev => ({ ...prev, value_score: score }))}
                    >
                      {score}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button type="submit" className="flex-1">
                Update Review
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
