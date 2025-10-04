import { createClient } from "@/lib/supabase/client"

interface AnalysisData {
  color: string
  texture: string
  grade: string
  origin: string
  quality_indicators: string[]
  flavor_profile: string[]
  confidence: number
  notes: string
}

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
}

interface ScoredMatch extends MatchaProduct {
  confidence: number
  match_reasons: string[]
}

export class ProductMatcher {
  async findMatchingProducts(analysis: AnalysisData): Promise<ScoredMatch[]> {
    try {
      // Get all matcha products from database
      const supabase = createClient()
      const { data: products, error } = await supabase
        .from("matcha_products")
        .select("*")
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Database query error:", error)
        return []
      }

      if (!products || products.length === 0) {
        console.log("No products found in database")
        return []
      }

      // Score and rank products based on analysis
      const scoredMatches = products
        .map((product: MatchaProduct) => this.scoreProduct(product, analysis))
        .filter((match: ScoredMatch) => match.confidence > 0.3) // Only return matches with >30% confidence
        .sort((a: ScoredMatch, b: ScoredMatch) => b.confidence - a.confidence) // Sort by confidence descending
        .slice(0, 5) // Return top 5 matches

      return scoredMatches
    } catch (error) {
      console.error("Error finding matching products:", error)
      return []
    }
  }

  private scoreProduct(product: MatchaProduct, analysis: AnalysisData): ScoredMatch {
    let score = 0
    const matchReasons: string[] = []
    const maxScore = 100

    // Grade matching (30% weight)
    const gradeScore = this.scoreGrade(product.grade, analysis.grade)
    score += gradeScore * 0.3
    if (gradeScore > 0.7) {
      matchReasons.push(`Grade match: ${product.grade}`)
    }

    // Origin matching (25% weight)
    const originScore = this.scoreOrigin(product.origin, analysis.origin)
    score += originScore * 0.25
    if (originScore > 0.7) {
      matchReasons.push(`Origin match: ${product.origin}`)
    }

    // Flavor profile matching (25% weight)
    const flavorScore = this.scoreFlavorProfile(product.flavor_profile, analysis.flavor_profile)
    score += flavorScore * 0.25
    if (flavorScore > 0.6) {
      matchReasons.push("Similar flavor profile")
    }

    // Quality indicators matching (15% weight)
    const qualityScore = this.scoreQualityIndicators(product, analysis.quality_indicators)
    score += qualityScore * 0.15
    if (qualityScore > 0.6) {
      matchReasons.push("Quality indicators match")
    }

    // AI confidence boost (5% weight)
    const confidenceBoost = Math.min(analysis.confidence / 100, 1) * 0.05
    score += confidenceBoost

    // Ensure score is between 0 and 1
    const finalScore = Math.min(Math.max(score, 0), 1)

    return {
      ...product,
      confidence: finalScore,
      match_reasons: matchReasons,
    }
  }

  private scoreGrade(productGrade: string, analysisGrade: string): number {
    if (!analysisGrade || analysisGrade.toLowerCase() === "unknown") {
      return 0.5 // Neutral score if grade is unknown
    }

    const normalizeGrade = (grade: string): string => {
      return grade.toLowerCase().replace(/[^a-z]/g, "")
    }

    const productGradeNorm = normalizeGrade(productGrade)
    const analysisGradeNorm = normalizeGrade(analysisGrade)

    // Exact match
    if (productGradeNorm === analysisGradeNorm) {
      return 1.0
    }

    // Grade hierarchy matching
    const gradeHierarchy = {
      ceremonial: ["ceremonial", "premium", "koicha"],
      premium: ["premium", "ceremonial", "high"],
      culinary: ["culinary", "cooking", "baking"],
      daily: ["daily", "regular", "standard"],
    }

    for (const [category, variants] of Object.entries(gradeHierarchy)) {
      if (variants.some((v) => productGradeNorm.includes(v)) && variants.some((v) => analysisGradeNorm.includes(v))) {
        return 0.8
      }
    }

    // Partial match
    if (productGradeNorm.includes(analysisGradeNorm) || analysisGradeNorm.includes(productGradeNorm)) {
      return 0.6
    }

    return 0.2
  }

  private scoreOrigin(productOrigin: string, analysisOrigin: string): number {
    if (!analysisOrigin || analysisOrigin.toLowerCase() === "unknown") {
      return 0.5 // Neutral score if origin is unknown
    }

    const normalizeOrigin = (origin: string): string => {
      return origin.toLowerCase().replace(/[^a-z\s]/g, "")
    }

    const productOriginNorm = normalizeOrigin(productOrigin)
    const analysisOriginNorm = normalizeOrigin(analysisOrigin)

    // Exact match
    if (productOriginNorm === analysisOriginNorm) {
      return 1.0
    }

    // Region matching (e.g., "Uji" matches "Uji, Kyoto")
    const productRegions = productOriginNorm.split(/[,\s]+/).filter(Boolean)
    const analysisRegions = analysisOriginNorm.split(/[,\s]+/).filter(Boolean)

    let matchCount = 0
    for (const region of analysisRegions) {
      if (productRegions.some((pr) => pr.includes(region) || region.includes(pr))) {
        matchCount++
      }
    }

    if (matchCount > 0) {
      return Math.min(matchCount / Math.max(productRegions.length, analysisRegions.length), 1) * 0.9
    }

    // Famous matcha regions
    const famousRegions = ["uji", "nishio", "kyoto", "shizuoka", "kagoshima"]
    const productHasFamous = famousRegions.some((region) => productOriginNorm.includes(region))
    const analysisHasFamous = famousRegions.some((region) => analysisOriginNorm.includes(region))

    if (productHasFamous && analysisHasFamous) {
      return 0.6
    }

    return 0.3
  }

  private scoreFlavorProfile(productFlavors: string[], analysisFlavors: string[]): number {
    if (!analysisFlavors || analysisFlavors.length === 0) {
      return 0.5 // Neutral score if no flavor analysis
    }

    const normalizeFlavor = (flavor: string): string => {
      return flavor.toLowerCase().trim()
    }

    const productFlavorsNorm = productFlavors.map(normalizeFlavor)
    const analysisFlavorsNorm = analysisFlavors.map(normalizeFlavor)

    // Direct matches
    let exactMatches = 0
    for (const flavor of analysisFlavorsNorm) {
      if (productFlavorsNorm.includes(flavor)) {
        exactMatches++
      }
    }

    if (exactMatches > 0) {
      return Math.min(exactMatches / Math.max(productFlavorsNorm.length, analysisFlavorsNorm.length), 1)
    }

    // Semantic similarity
    const flavorSynonyms = {
      umami: ["savory", "rich", "deep"],
      sweet: ["mild", "smooth", "gentle"],
      bitter: ["astringent", "strong", "bold"],
      vegetal: ["grassy", "fresh", "green"],
      floral: ["delicate", "aromatic", "fragrant"],
      earthy: ["mineral", "robust", "complex"],
    }

    let semanticMatches = 0
    for (const analysisFlavor of analysisFlavorsNorm) {
      for (const productFlavor of productFlavorsNorm) {
        // Check synonyms
        for (const [key, synonyms] of Object.entries(flavorSynonyms)) {
          if (
            (synonyms.includes(analysisFlavor) || analysisFlavor === key) &&
            (synonyms.includes(productFlavor) || productFlavor === key)
          ) {
            semanticMatches++
            break
          }
        }
      }
    }

    if (semanticMatches > 0) {
      return Math.min(semanticMatches / Math.max(productFlavorsNorm.length, analysisFlavorsNorm.length), 1) * 0.8
    }

    return 0.2
  }

  private scoreQualityIndicators(product: MatchaProduct, qualityIndicators: string[]): number {
    if (!qualityIndicators || qualityIndicators.length === 0) {
      return 0.5 // Neutral score if no quality indicators
    }

    let score = 0.5 // Base score

    // Check for ceremonial grade indicators
    const ceremonialIndicators = ["vibrant", "bright", "fine", "smooth", "premium", "high quality"]
    const hasCeremonialIndicators = qualityIndicators.some((indicator) =>
      ceremonialIndicators.some((ci) => indicator.toLowerCase().includes(ci)),
    )

    if (product.ceremonial_grade && hasCeremonialIndicators) {
      score += 0.3
    }

    // Check for color quality indicators
    const colorIndicators = ["green", "jade", "vibrant", "bright"]
    const hasGoodColor = qualityIndicators.some((indicator) =>
      colorIndicators.some((ci) => indicator.toLowerCase().includes(ci)),
    )

    if (hasGoodColor) {
      score += 0.2
    }

    return Math.min(score, 1)
  }
}

// Convenience function for API routes
export async function findMatchingProducts(analysis: AnalysisData): Promise<ScoredMatch[]> {
  const matcher = new ProductMatcher()
  return await matcher.findMatchingProducts(analysis)
}
