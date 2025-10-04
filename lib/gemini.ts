import { GoogleGenerativeAI } from "@google/generative-ai"
import { findMatchingProducts } from "./product-matching"

const apiKey = process.env.GEMINI_API_KEY

// Initialize Gemini AI
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null

function getMockAnalysis() {
  const mockAnalyses = [
    {
      analysis: {
        color: "Vibrant jade green with excellent color retention, indicating high chlorophyll content",
        texture: "Ultra-fine powder with smooth, silky consistency typical of stone-ground matcha",
        grade: "Ceremonial Grade",
        origin: "Uji, Japan",
        quality_indicators: ["Vibrant green color", "Fine particle size", "No visible stems", "Fresh aroma"],
        flavor_profile: ["Sweet", "Umami", "Vegetal", "Creamy"],
        confidence: 92,
        notes:
          "High-quality ceremonial grade matcha with excellent visual characteristics. The vibrant color and fine texture suggest careful cultivation and traditional stone grinding.",
      },
    },
    {
      analysis: {
        color: "Rich emerald green with slight yellow undertones, good quality coloration",
        texture: "Fine powder with good consistency, some minor clumping visible",
        grade: "Premium Grade",
        origin: "Nishio, Japan",
        quality_indicators: ["Good green color", "Fine texture", "Minimal oxidation", "Fresh appearance"],
        flavor_profile: ["Balanced", "Slightly bitter", "Grassy", "Smooth"],
        confidence: 87,
        notes:
          "Premium grade matcha suitable for both ceremony and culinary use. Good color retention and texture indicate proper storage and processing.",
      },
    },
    {
      analysis: {
        color: "Bright green with excellent vibrancy, premium color quality",
        texture: "Exceptionally fine powder, perfectly smooth with no clumping",
        grade: "Ceremonial Grade",
        origin: "Kyoto, Japan",
        quality_indicators: ["Exceptional color", "Perfect texture", "No oxidation", "Premium appearance"],
        flavor_profile: ["Sweet", "Complex umami", "Delicate", "Smooth finish"],
        confidence: 95,
        notes:
          "Exceptional ceremonial grade matcha with perfect visual characteristics. The vibrant color and ultra-fine texture indicate top-tier quality and expert processing.",
      },
    },
  ]

  return mockAnalyses[Math.floor(Math.random() * mockAnalyses.length)]
}

export async function analyzeMatchaImage(imageBuffer: Buffer, mimeType: string) {
  try {
    if (!apiKey || !genAI) {
      console.log("[v0] Using mock analysis - Gemini API key not available")

      // Simulate API delay for realistic experience
      await new Promise((resolve) => setTimeout(resolve, 2000))

      return getMockAnalysis()
    }

    console.log("[v0] Starting Gemini analysis...")
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

    const prompt = `
    You are an expert matcha tea specialist. Analyze this image of matcha powder and provide detailed information.

    Please analyze the matcha powder in this image and provide:
    1. Visual quality assessment (color, texture, fineness)
    2. Likely grade (ceremonial, premium, culinary, etc.)
    3. Estimated origin region (if identifiable)
    4. Quality indicators you can observe
    5. Potential flavor profile based on visual cues
    6. Confidence level in your assessment (0-100%)

    Format your response as JSON with the following structure:
    {
      "analysis": {
        "color": "description of color quality",
        "texture": "description of texture and fineness",
        "grade": "estimated grade",
        "origin": "estimated origin or 'unknown'",
        "quality_indicators": ["list", "of", "quality", "indicators"],
        "flavor_profile": ["list", "of", "likely", "flavors"],
        "confidence": 85,
        "notes": "additional observations"
      }
    }
    `

    const imagePart = {
      inlineData: {
        data: imageBuffer.toString("base64"),
        mimeType: mimeType,
      },
    }

    const result = await model.generateContent([prompt, imagePart])
    const response = await result.response
    const text = response.text()

    // Try to parse JSON response
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0])
      }
    } catch (parseError) {
      console.error("Failed to parse JSON response:", parseError)
    }

    // Fallback: return structured response even if JSON parsing fails
    return {
      analysis: {
        color: "Unable to analyze",
        texture: "Unable to analyze",
        grade: "Unknown",
        origin: "Unknown",
        quality_indicators: [],
        flavor_profile: [],
        confidence: 0,
        notes: text.substring(0, 500), // First 500 chars as fallback
      },
    }
  } catch (error) {
    console.error("[v0] Gemini API error:", error)
    throw new Error("Failed to analyze image with Gemini Vision API")
  }
}

export { findMatchingProducts }
