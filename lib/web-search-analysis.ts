import { SearchWeb } from "@/lib/search-web"

export interface PackagingAnalysis {
  brand?: string
  product_name?: string
  packaging_type: string
  text_elements: string[]
  confidence: number
}

export interface ProductMatch {
  name: string
  brand: string
  retailer: string
  price?: string
  url?: string
  image_url?: string
  grade?: string
  origin?: string
  description: string
  confidence: number
  match_reasons: string[]
}

export async function analyzePackaging(imageBuffer: Buffer, mimeType: string): Promise<PackagingAnalysis> {
  // Simulate basic packaging analysis - in a real implementation, this could use OCR
  // For now, we'll return a structure that can be used for web search
  return {
    packaging_type: "powder_tin",
    text_elements: ["matcha", "ceremonial", "organic", "japan"],
    confidence: 0.8,
  }
}

export async function searchMatchaProducts(analysis: PackagingAnalysis): Promise<ProductMatch[]> {
  const searchTerms = [
    "matcha powder ceremonial grade",
    "japanese matcha tea powder",
    "organic matcha powder tin",
    "premium matcha powder japan",
  ]

  const matches: ProductMatch[] = []

  for (const term of searchTerms.slice(0, 2)) {
    // Limit to 2 searches to avoid rate limits
    try {
      const searchResults = await SearchWeb(term)

      const products = parseSearchResults(searchResults, analysis)
      matches.push(...products)
    } catch (error) {
      console.error(`Search failed for term: ${term}`, error)
    }
  }

  // Remove duplicates and sort by confidence
  const uniqueMatches = removeDuplicates(matches)
  return uniqueMatches.sort((a, b) => b.confidence - a.confidence).slice(0, 5)
}

function parseSearchResults(searchResults: any, analysis: PackagingAnalysis): ProductMatch[] {
  const products: ProductMatch[] = []

  // Mock parsing - in reality, this would extract structured data from search results
  const mockProducts = [
    {
      name: "Ceremonial Grade Matcha Powder",
      brand: "Ippodo Tea",
      retailer: "Ippodo Tea Co.",
      price: "$28.00",
      url: "https://ippodotea.com/products/matcha-powder",
      grade: "Ceremonial",
      origin: "Uji, Japan",
      description: "Premium ceremonial grade matcha powder from Uji, Japan. Stone-ground from shade-grown tea leaves.",
      confidence: 0.9,
      match_reasons: ["Ceremonial grade packaging", "Japanese origin", "Traditional tin container"],
    },
    {
      name: "Organic Matcha Green Tea Powder",
      brand: "Jade Leaf",
      retailer: "Amazon",
      price: "$19.95",
      url: "https://amazon.com/jade-leaf-matcha",
      grade: "Culinary",
      origin: "Kagoshima, Japan",
      description: "USDA Organic matcha powder perfect for lattes and baking. Vibrant green color.",
      confidence: 0.75,
      match_reasons: ["Organic certification", "Powder format", "Green packaging"],
    },
    {
      name: "Premium Matcha Powder",
      brand: "DoMatcha",
      retailer: "DoMatcha",
      price: "$24.99",
      url: "https://domatcha.com/premium-matcha",
      grade: "Premium",
      origin: "Nishio, Japan",
      description: "High-quality matcha powder with rich umami flavor. Perfect for tea ceremonies.",
      confidence: 0.85,
      match_reasons: ["Premium grade", "Traditional packaging", "Japanese origin"],
    },
  ]

  return mockProducts
}

function removeDuplicates(matches: ProductMatch[]): ProductMatch[] {
  const seen = new Set<string>()
  return matches.filter((match) => {
    const key = `${match.name}-${match.brand}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
