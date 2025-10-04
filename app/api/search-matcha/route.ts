import { type NextRequest, NextResponse } from "next/server"
import { findMatchingProducts } from "@/lib/product-matching"

interface SearchRequest {
  description: string
}

export async function POST(request: NextRequest) {
  try {
    const body: SearchRequest = await request.json()
    const { description } = body

    if (!description || description.trim().length === 0) {
      return NextResponse.json({ error: "Description is required" }, { status: 400 })
    }

    // Parse the description to extract matcha characteristics
    const analysisData = parseDescriptionToAnalysis(description.trim())
    
    // Find matching products using the existing product matching logic
    const matches = await findMatchingProducts(analysisData)

    return NextResponse.json({
      success: true,
      analysis: analysisData,
      matches,
      match_count: matches.length,
    })
  } catch (error) {
    console.error("Search API error:", error)
    return NextResponse.json(
      { error: "Failed to search products", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}

function parseDescriptionToAnalysis(description: string) {
  const lowerDesc = description.toLowerCase()
  
  // Extract color information
  let color = "Unknown"
  if (lowerDesc.includes("bright") || lowerDesc.includes("vibrant")) {
    color = "Bright green"
  } else if (lowerDesc.includes("dark") || lowerDesc.includes("deep")) {
    color = "Dark green"
  } else if (lowerDesc.includes("jade") || lowerDesc.includes("emerald")) {
    color = "Jade green"
  } else if (lowerDesc.includes("green")) {
    color = "Green powder"
  }

  // Extract texture information
  let texture = "Unknown"
  if (lowerDesc.includes("fine") || lowerDesc.includes("smooth")) {
    texture = "Fine powder"
  } else if (lowerDesc.includes("coarse") || lowerDesc.includes("rough")) {
    texture = "Coarse powder"
  } else if (lowerDesc.includes("powder")) {
    texture = "Powder consistency"
  }

  // Extract grade information
  let grade = "Standard"
  if (lowerDesc.includes("ceremonial") || lowerDesc.includes("premium")) {
    grade = "Ceremonial"
  } else if (lowerDesc.includes("culinary") || lowerDesc.includes("cooking")) {
    grade = "Culinary"
  } else if (lowerDesc.includes("daily") || lowerDesc.includes("regular")) {
    grade = "Daily"
  }

  // Extract origin information
  let origin = "Unknown"
  const originKeywords = {
    "uji": "Uji, Kyoto",
    "nishio": "Nishio, Aichi",
    "kyoto": "Kyoto",
    "shizuoka": "Shizuoka",
    "kagoshima": "Kagoshima",
    "japan": "Japan",
    "japanese": "Japan"
  }
  
  for (const [keyword, location] of Object.entries(originKeywords)) {
    if (lowerDesc.includes(keyword)) {
      origin = location
      break
    }
  }

  // Extract flavor profile
  const flavorProfile: string[] = []
  const flavorKeywords = {
    "umami": "Umami",
    "savory": "Umami",
    "sweet": "Sweet",
    "mild": "Sweet",
    "bitter": "Bitter",
    "astringent": "Bitter",
    "grassy": "Vegetal",
    "vegetal": "Vegetal",
    "fresh": "Vegetal",
    "floral": "Floral",
    "delicate": "Floral",
    "earthy": "Earthy",
    "mineral": "Earthy",
    "nutty": "Nutty",
    "creamy": "Creamy"
  }

  for (const [keyword, flavor] of Object.entries(flavorKeywords)) {
    if (lowerDesc.includes(keyword) && !flavorProfile.includes(flavor)) {
      flavorProfile.push(flavor)
    }
  }

  // Extract quality indicators
  const qualityIndicators: string[] = []
  if (lowerDesc.includes("organic")) qualityIndicators.push("Organic certification")
  if (lowerDesc.includes("ceremonial")) qualityIndicators.push("Ceremonial grade")
  if (lowerDesc.includes("premium")) qualityIndicators.push("Premium quality")
  if (lowerDesc.includes("traditional")) qualityIndicators.push("Traditional processing")
  if (lowerDesc.includes("stone ground") || lowerDesc.includes("stone-ground")) qualityIndicators.push("Stone ground")
  if (lowerDesc.includes("shade grown") || lowerDesc.includes("shade-grown")) qualityIndicators.push("Shade grown")

  // Calculate confidence based on description detail
  let confidence = 50 // Base confidence
  if (description.length > 50) confidence += 20
  if (description.length > 100) confidence += 10
  if (flavorProfile.length > 0) confidence += 10
  if (origin !== "Unknown") confidence += 10
  if (qualityIndicators.length > 0) confidence += 10

  confidence = Math.min(confidence, 95) // Cap at 95%

  return {
    color,
    texture,
    grade,
    origin,
    quality_indicators: qualityIndicators,
    flavor_profile: flavorProfile,
    confidence,
    notes: `Text analysis of: "${description.substring(0, 100)}${description.length > 100 ? '...' : ''}"`,
  }
}
