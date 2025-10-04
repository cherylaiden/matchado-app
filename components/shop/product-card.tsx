"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Star } from "lucide-react"
import Image from "next/image"

interface ProductCardProps {
  product: {
    id: string
    name: string
    currentPrice: string
    originalPrice?: string
    image: string
    label?: {
      text: string
      variant: "last-call" | "organic"
    }
    rating?: number
    reviewCount?: number
    hasVariants?: boolean
    variants?: string[]
  }
  aggregatedReviews?: {
    averageRating: number
    reviewCount: number
  }
}

export function ProductCard({ product, aggregatedReviews }: ProductCardProps) {
  const { name, currentPrice, originalPrice, image, label, rating, reviewCount, hasVariants, variants } = product
  
  // Use aggregated reviews if available, otherwise fall back to product data
  const displayRating = aggregatedReviews?.averageRating || rating || 0
  const displayReviewCount = aggregatedReviews?.reviewCount || reviewCount || 0

  const renderStars = (rating: number) => {
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 !== 0

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
      )
    }

    if (hasHalfStar) {
      stars.push(
        <Star key="half" className="w-4 h-4 fill-yellow-400/50 text-yellow-400" />
      )
    }

    const remainingStars = 5 - Math.ceil(rating)
    for (let i = 0; i < remainingStars; i++) {
      stars.push(
        <Star key={`empty-${i}`} className="w-4 h-4 text-gray-300" />
      )
    }

    return stars
  }

  return (
    <Card className="bg-white rounded-lg shadow-sm border-0 overflow-hidden hover:shadow-md transition-shadow h-full flex flex-col">
      <CardContent className="p-0 flex flex-col h-full">
        {/* Product Image Container */}
        <div className="relative p-7 pb-5">
          {/* Label */}
          {label && (
            <Badge
              className={`absolute top-4 left-6 z-10 rounded-md text-xs font-bold tracking-widest uppercase px-2 py-1 font-gt-maru-mono ${
                label.variant === "last-call"
                  ? "bg-blue-900 text-white"
                  : "bg-blue-900 text-white"
              }`}
            >
              {label.text}
            </Badge>
          )}

          {/* Product Image */}
          <div className="flex justify-center items-center h-56">
            <Image
              src={image}
              alt={name}
              width={160}
              height={160}
              className="object-contain"
            />
          </div>
        </div>

        {/* Product Details */}
        <div className="px-6 pb-4 flex flex-col flex-1">
          {/* Product Name */}
          <h3 className="font-semibold text-gray-900 text-base leading-tight font-aktiv-grotesk mb-3">
            {name}
          </h3>

          {/* Pricing */}
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg font-semibold text-gray-900 font-aktiv-grotesk">
              {currentPrice}
            </span>
            {originalPrice && (
              <span className="text-sm text-gray-500 line-through font-aktiv-grotesk">
                {originalPrice}
              </span>
            )}
          </div>

          {/* Spacer to push content to bottom */}
          <div className="flex-1"></div>

          {/* Variants or Add to Cart */}
          <div className="flex gap-2 mb-3">
            {hasVariants && variants ? (
              <>
                <Select defaultValue={variants[0]}>
                  <SelectTrigger className="flex-1 bg-white border-gray-300 rounded-md font-aktiv-grotesk">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {variants.map((variant) => (
                      <SelectItem key={variant} value={variant} className="font-aktiv-grotesk">
                        {variant}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button className="bg-[#91C059] hover:bg-[#7BA04A] text-white rounded-md px-4 py-2 text-sm font-bold tracking-wide uppercase font-gt-maru-mono">
                  Add to cart
                </Button>
              </>
            ) : (
              <Button className="w-full bg-[#91C059] hover:bg-[#7BA04A] text-white rounded-md py-2 text-sm font-bold tracking-wide uppercase font-gt-maru-mono">
                Add to cart
              </Button>
            )}
          </div>

          {/* Reviews */}
          <div className="flex items-center gap-2">
            <div className="flex items-center">
              {renderStars(displayRating)}
            </div>
            <span className="text-sm text-gray-500 font-aktiv-grotesk">
              {displayReviewCount.toLocaleString()} reviews
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
