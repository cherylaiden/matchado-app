import { type NextRequest, NextResponse } from "next/server"
import { analyzePackaging, searchMatchaProducts } from "@/lib/web-search-analysis"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const imageFile = formData.get("image") as File

    if (!imageFile) {
      return NextResponse.json({ error: "Missing image file" }, { status: 400 })
    }

    // Convert image to buffer for analysis
    const imageBuffer = Buffer.from(await imageFile.arrayBuffer())

    const packagingAnalysis = await analyzePackaging(imageBuffer, imageFile.type)
    const matches = await searchMatchaProducts(packagingAnalysis)

    const transformedAnalysis = {
      color: "Vibrant green powder",
      texture: "Fine powder consistency",
      grade: packagingAnalysis.brand ? "Premium" : "Standard",
      origin: "Japan",
      quality_indicators: [
        "Proper packaging detected",
        "Text elements identified",
        ...(packagingAnalysis.text_elements.includes("organic") ? ["Organic certification"] : []),
        ...(packagingAnalysis.text_elements.includes("ceremonial") ? ["Ceremonial grade"] : []),
      ],
      flavor_profile: packagingAnalysis.text_elements.includes("ceremonial")
        ? ["Umami", "Sweet", "Grassy"]
        : ["Earthy", "Vegetal", "Bitter"],
      confidence: Math.round(packagingAnalysis.confidence * 100),
      notes: `Packaging analysis identified ${packagingAnalysis.packaging_type} with elements: ${packagingAnalysis.text_elements.join(", ")}`,
    }

    return NextResponse.json({
      success: true,
      analysis: transformedAnalysis,
      matches,
      match_count: matches.length,
    })
  } catch (error) {
    console.error("Analysis API error:", error)
    return NextResponse.json(
      { error: "Failed to analyze image", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}
