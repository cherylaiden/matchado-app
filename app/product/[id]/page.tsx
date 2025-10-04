"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Star, MapPin, Leaf, DollarSign, Heart, Share2, ShoppingCart } from "lucide-react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"

interface MatchaProduct {
  id: string
  name: string
  brand: string
  origin: string
  grade: string
  flavor_profile: string[]
  tasting_notes: string
  price_range: string
  ceremonial_grade: boolean
  description: string
  image_url?: string
  created_at: string
}

export default function ProductPage() {
  const params = useParams()
  const router = useRouter()
  const [product, setProduct] = useState<MatchaProduct | null>(null)
  const [loading, setLoading] = useState(true)
  const [isFavorite, setIsFavorite] = useState(false)

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        console.log("Fetching product with ID:", params.id)
        const supabase = createClient()
        
        // First, let's check if the table exists and has data
        const { data: allProducts, error: listError } = await supabase
          .from("matcha_products")
          .select("id, name")
          .limit(5)
        
        if (listError) {
          console.error("Error listing products:", {
            message: listError.message,
            details: listError.details,
            hint: listError.hint,
            code: listError.code
          })
        } else {
          console.log("Available products:", allProducts)
        }

        const { data, error } = await supabase
          .from("matcha_products")
          .select("*")
          .eq("id", params.id)
          .single()

        if (error) {
          console.error("Error fetching product:", {
            message: error.message,
            details: error.details,
            hint: error.hint,
            code: error.code
          })
          return
        }

        if (!data) {
          console.error("No product data returned for ID:", params.id)
          return
        }

        console.log("Successfully fetched product:", data)
        setProduct(data)
      } catch (error) {
        console.error("Unexpected error fetching product:", {
          message: error instanceof Error ? error.message : 'Unknown error',
          error: error
        })
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      fetchProduct()
    } else {
      setLoading(false)
    }
  }, [params.id])

  const handleAddToFavorites = () => {
    setIsFavorite(!isFavorite)
    // TODO: Implement actual favorite functionality
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product?.name,
        text: `Check out this amazing matcha: ${product?.name}`,
        url: window.location.href,
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading product...</p>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Product Not Found</h1>
          <p className="text-muted-foreground mb-6">The product you're looking for doesn't exist.</p>
          <Button asChild>
            <Link href="/identify">Back to Search</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button asChild variant="outline" className="mb-6">
            <Link href="/identify" className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Search
            </Link>
          </Button>
          
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <Badge variant="secondary" className="text-sm">
                  {product.grade}
                </Badge>
                {product.ceremonial_grade && (
                  <Badge variant="outline" className="text-accent border-accent">
                    Ceremonial Grade
                  </Badge>
                )}
              </div>
              <h1 className="text-4xl font-bold mb-2">{product.name}</h1>
              <p className="text-xl text-muted-foreground mb-4">{product.brand}</p>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleAddToFavorites}
                className={isFavorite ? "text-red-500 border-red-500" : ""}
              >
                <Heart className={`w-4 h-4 mr-2 ${isFavorite ? "fill-current" : ""}`} />
                {isFavorite ? "Favorited" : "Add to Favorites"}
              </Button>
              <Button variant="outline" size="sm" onClick={handleShare}>
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Product Image */}
          <div className="space-y-4">
            <Card className="aspect-square overflow-hidden">
              <div className="w-full h-full bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center">
                <Leaf className="w-24 h-24 text-green-600" />
              </div>
            </Card>
          </div>

          {/* Product Details */}
          <div className="space-y-6">
            {/* Price and Actions */}
            <div className="flex items-center justify-between">
              <div className="text-3xl font-bold">{product.price_range}</div>
              <Button size="lg" className="bg-[#91C059] text-white hover:bg-[#7BA04A]">
                <ShoppingCart className="w-5 h-5 mr-2" />
                Add to Cart
              </Button>
            </div>

            {/* Product Info */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <span className="font-normal">Origin:</span>
                <span>{product.origin}</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-muted-foreground" />
                <span className="font-normal">Grade:</span>
                <span>{product.grade}</span>
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="text-lg font-semibold mb-3">Description</h3>
              <p className="text-muted-foreground leading-relaxed">{product.description}</p>
            </div>

            {/* Flavor Profile */}
            {product.flavor_profile && product.flavor_profile.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-3">Flavor Profile</h3>
                <div className="flex flex-wrap gap-2">
                  {product.flavor_profile.map((flavor, index) => (
                    <Badge key={index} variant="secondary" className="text-sm">
                      {flavor}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Tasting Notes */}
            {product.tasting_notes && (
              <div>
                <h3 className="text-lg font-semibold mb-3">Tasting Notes</h3>
                <p className="text-muted-foreground leading-relaxed">{product.tasting_notes}</p>
              </div>
            )}

            {/* Additional Info */}
            <div className="pt-6 border-t">
              <h3 className="text-lg font-semibold mb-3">Product Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Brand:</span>
                  <span>{product.brand}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Grade:</span>
                  <span>{product.grade}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Origin:</span>
                  <span>{product.origin}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Type:</span>
                  <span>{product.ceremonial_grade ? "Ceremonial" : "Culinary"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
