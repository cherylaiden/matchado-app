"use client"

import { useEffect, useState } from "react"
import { ProductCard } from "./product-card"
import { auth } from "@/lib/auth-client"
import { createClient } from "@/lib/supabase/client"

interface Product {
  id: string
  name: string
  brand: string
  price_range?: string
  image_url?: string
  grade?: string
  organic?: boolean
}

interface AggregatedReviews {
  [productId: string]: {
    averageRating: number
    reviewCount: number
  }
}

// Fallback static data in case database is not set up
const fallbackProducts = [
  {
    id: "1",
    name: "Rocky's Matcha Single Cultivar Samidori Matcha",
    brand: "Rocky's Matcha",
    price_range: "$24.99",
    image_url: "/rocky-matcha-samidori.webp",
    grade: "Premium",
    organic: false
  },
  {
    id: "2",
    name: "Wako Ceremonial Matcha",
    brand: "Wako",
    price_range: "$32.99",
    image_url: "/wako-matcha.jpg",
    grade: "Ceremonial",
    organic: false
  },
  {
    id: "3",
    name: "Matsu Ume Ceremonial",
    brand: "Matsu Ume",
    price_range: "$39.99",
    image_url: "/matsu-ume-matcha.webp",
    grade: "Ceremonial",
    organic: true
  },
  {
    id: "4",
    name: "Ippodo Ikuyo Matcha",
    brand: "Ippodo",
    price_range: "$45.99",
    image_url: "/ippodo-ikuyo-matcha.webp",
    grade: "Ceremonial",
    organic: true
  }
]

const fallbackReviews: AggregatedReviews = {
  "1": { averageRating: 4.8, reviewCount: 89 },
  "2": { averageRating: 4.9, reviewCount: 156 },
  "3": { averageRating: 4.7, reviewCount: 234 },
  "4": { averageRating: 4.9, reviewCount: 312 }
}

export function BestSellersSection() {
  const [products, setProducts] = useState<Product[]>(fallbackProducts)
  const [aggregatedReviews, setAggregatedReviews] = useState<AggregatedReviews>(fallbackReviews)
  const [loading, setLoading] = useState(false)
  const [useFallback, setUseFallback] = useState(true)

  useEffect(() => {
    const fetchProductsAndReviews = async () => {
      try {
        setLoading(true)
        const supabase = createClient()
        
        console.log("Attempting to fetch products from database...")
        
        // Fetch products from database
        const { data: productsData, error: productsError } = await supabase
          .from("matcha_products")
          .select("id, name, brand, price_range, image_url, grade, organic")
          .limit(8)
          .order("created_at", { ascending: false })

        if (productsError) {
          console.error("Error fetching products:", productsError)
          console.log("Keeping fallback products due to database error")
          return
        }

        if (productsData && productsData.length > 0) {
          console.log("Found products in database:", productsData.length)
          setProducts(productsData)
          setUseFallback(false)
          
          // Fetch aggregated reviews for these products
          const productIds = productsData.map(p => p.id)
          try {
            const { data: reviewsData, error: reviewsError } = await auth.getAggregatedProductReviews(productIds)
            
            if (reviewsError) {
              console.error("Error fetching aggregated reviews:", reviewsError)
            } else if (reviewsData) {
              console.log("Found aggregated reviews:", reviewsData)
              setAggregatedReviews(reviewsData)
            }
          } catch (reviewError) {
            console.error("Exception in getAggregatedProductReviews:", reviewError)
            // Continue with fallback review data
          }
        } else {
          console.log("No products found in database, keeping fallback")
        }
      } catch (error) {
        console.error("Error in fetchProductsAndReviews:", error)
        console.log("Keeping fallback products due to exception")
      } finally {
        setLoading(false)
      }
    }

    // Try to fetch from database but don't block rendering
    fetchProductsAndReviews().catch(error => {
      console.error("Unhandled error in fetchProductsAndReviews:", error)
      setLoading(false)
    })
  }, [])

  const formatPrice = (priceRange?: string) => {
    if (!priceRange) return "$29.99"
    // Extract first price from range like "$20-30" or just return the price
    const match = priceRange.match(/\$(\d+)/)
    return match ? `$${match[1]}.99` : priceRange
  }

  const getLabel = (product: Product) => {
    if (product.grade === "Ceremonial") {
      return { text: "Ceremonial", variant: "last-call" as const }
    }
    if (product.organic) {
      return { text: "Organic", variant: "organic" as const }
    }
    return undefined
  }

  if (loading) {
    return (
      <section className="py-16 bg-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4 font-system-ui">
              Shop bestsellers
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg shadow-sm border-0 h-80 animate-pulse">
                <div className="p-7 pb-5">
                  <div className="h-56 bg-gray-200 rounded"></div>
                </div>
                <div className="px-6 pb-4">
                  <div className="h-4 bg-gray-200 rounded mb-3"></div>
                  <div className="h-6 bg-gray-200 rounded mb-3"></div>
                  <div className="h-10 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-16 bg-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Title */}
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4 font-system-ui">
            Shop bestsellers
          </h2>
          {useFallback && (
            <p className="text-sm text-gray-500 mb-4">
              Using sample data (database not connected)
            </p>
          )}
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard 
              key={product.id} 
              product={{
                id: product.id,
                name: product.name,
                currentPrice: formatPrice(product.price_range),
                image: product.image_url || "/placeholder.jpg",
                label: getLabel(product)
              }}
              aggregatedReviews={aggregatedReviews[product.id]}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
