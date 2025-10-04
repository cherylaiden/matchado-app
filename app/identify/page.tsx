"use client"

import { useState } from "react"
import { ImageUpload } from "@/components/matcha/image-upload"
import { TextSearch } from "@/components/matcha/text-search"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ArrowLeft, Star, MapPin, Leaf, DollarSign, Brain, CheckCircle, TrendingUp, Camera, Type, Eye, Heart } from "lucide-react"
import Link from "next/link"

interface MatchResult {
  id: string
  name: string
  brand: string
  origin: string
  grade: string
  confidence: number
  image_url?: string
  flavor_profile: string[]
  tasting_notes: string
  price_range: string
  ceremonial_grade: boolean
  match_reasons: string[]
}

interface AnalysisResult {
  confidence: number
  color: string
  texture: string
  grade: string
  origin: string
  quality_indicators: string[]
  flavor_profile: string[]
  notes: string
}

export default function IdentifyPage() {
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [results, setResults] = useState<MatchResult[]>([])
  const [analysisData, setAnalysisData] = useState<AnalysisResult | null>(null)
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null)
  const [matchCount, setMatchCount] = useState(0)
  const [activeTab, setActiveTab] = useState("photo")
  const [showAnalysisPopup, setShowAnalysisPopup] = useState(false)
  const [openMatchReasonsPopup, setOpenMatchReasonsPopup] = useState<string | null>(null)

  const handleUploadComplete = (imageUrl: string, uploadId: string) => {
    setUploadedImageUrl(imageUrl)
  }

  const handleAnalysisStart = () => {
    setIsAnalyzing(true)
    setResults([])
    setAnalysisData(null)
    setMatchCount(0)
  }

  const handleAnalysisComplete = (analysisResults: any) => {
    setIsAnalyzing(false)
    if (analysisResults) {
      setAnalysisData(analysisResults.analysis || analysisResults)
      setResults(analysisResults.matches || [])
      setMatchCount(analysisResults.match_count || 0)
    }
  }

  const handleSearchComplete = (searchResults: any) => {
    setIsAnalyzing(false)
    if (searchResults) {
      setAnalysisData(searchResults.analysis || searchResults)
      setResults(searchResults.matches || [])
      setMatchCount(searchResults.match_count || 0)
    }
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return "text-green-600 bg-green-50"
    if (confidence >= 0.6) return "text-blue-600 bg-blue-50"
    if (confidence >= 0.4) return "text-yellow-600 bg-yellow-50"
    return "text-red-600 bg-red-50"
  }

  const getConfidenceLabel = (confidence: number) => {
    if (confidence >= 0.8) return "Excellent Match"
    if (confidence >= 0.6) return "Good Match"
    if (confidence >= 0.4) return "Possible Match"
    return "Low Confidence"
  }

  return (
    <div className="min-h-screen bg-[#F5F1EB] relative">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-100" 
        style={{ 
          backgroundImage: 'url("/identify-background-pic-2.webp")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          imageRendering: 'auto',
          backfaceVisibility: 'hidden',
          transform: 'translateZ(0)'
        } as React.CSSProperties}
      >
      </div>
      
      {/* Content */}
      <div className="relative z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Header */}
        <div className="mb-16">
          <Button asChild variant="outline" className="mb-8 bg-transparent text-white border-white/50 hover:bg-white/10 px-8 py-3 rounded-lg font-bold tracking-wide uppercase transition-colors text-lg font-gt-maru-mono">
            <Link href="/" className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Link>
          </Button>
          <h1 className="text-4xl md:text-6xl font-normal leading-tight text-balance text-white mb-6 font-system-ui">Find Your Matcha</h1>
          <p className="text-lg text-white/90 font-aktiv-grotesk leading-relaxed">
            Upload a photo or describe your matcha to discover the perfect match
          </p>
        </div>

        {/* Search Section */}
        <div className="mb-16">
          <div className="bg-white/90 backdrop-blur-sm rounded-lg p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="photo" className="flex items-center gap-2 font-gt-maru-mono font-bold tracking-wide uppercase">
                  <Camera className="w-4 h-4" />
                  Upload Photo
                </TabsTrigger>
                <TabsTrigger value="text" className="flex items-center gap-2 font-gt-maru-mono font-bold tracking-wide uppercase">
                  <Type className="w-4 h-4" />
                  Describe Matcha
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="photo" className="space-y-4">
                <ImageUpload
                  onUploadComplete={handleUploadComplete}
                  onAnalysisStart={handleAnalysisStart}
                  onAnalysisComplete={handleAnalysisComplete}
                />
              </TabsContent>
              
              <TabsContent value="text" className="space-y-4">
                <TextSearch
                  onSearchStart={handleAnalysisStart}
                  onSearchComplete={handleSearchComplete}
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>


        {(isAnalyzing || results.length > 0) && (
          <div className="space-y-12">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl md:text-4xl font-normal leading-tight text-balance text-white font-system-ui">
                  {isAnalyzing ? "Finding Matches..." : "Product Matches"}
                </h2>
                {matchCount > 0 && (
                  <p className="text-white/80 mt-2 font-aktiv-grotesk leading-relaxed">
                    Found {matchCount} potential matches in our database
                  </p>
                )}
              </div>
              {results.length > 0 && (
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-primary" />
                    <Badge variant="secondary" className="text-sm font-aktiv-grotesk">
                      {results.length} matches displayed
                    </Badge>
                  </div>
                  {analysisData && (
                    <Dialog open={showAnalysisPopup} onOpenChange={setShowAnalysisPopup}>
                      <DialogTrigger asChild>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="bg-transparent text-white border-white/50 hover:bg-white/10 font-gt-maru-mono font-bold tracking-wide uppercase"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Learn How
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle className="text-2xl md:text-3xl font-normal leading-snug text-balance text-gray-900 font-system-ui flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-[#91C059] to-[#7BA04A] rounded-full flex items-center justify-center shadow-lg">
                              <Brain className="w-5 h-5 text-white" />
                            </div>
                            AI Analysis Results
                          </DialogTitle>
                        </DialogHeader>
                        
                        {/* AI Analysis Content */}
                        <div className="space-y-6">
                          {/* Confidence Header */}
                          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-[#91C059]/10 to-[#7BA04A]/10 rounded-lg">
                            <div>
                              <p className="text-sm text-gray-600 font-aktiv-grotesk font-normal">
                                {activeTab === "photo" ? "Powered by Gemini Vision AI" : "Text Analysis Processing"}
                              </p>
                            </div>
                            <div className="text-right">
                              <Badge 
                                variant="secondary" 
                                className="text-lg px-4 py-2 font-aktiv-grotesk font-bold bg-gradient-to-r from-[#91C059] to-[#7BA04A] text-white"
                              >
                                {analysisData.confidence}% Confidence
                              </Badge>
                              <Progress 
                                value={analysisData.confidence} 
                                className="w-32 h-3 mt-3 bg-gray-200" 
                              />
                            </div>
                          </div>

                          <div className="grid lg:grid-cols-2 gap-6">
                            {/* Left Column */}
                            <div className="space-y-6">
                              {/* Visual Assessment */}
                              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
                                <div className="flex items-center gap-3 mb-4">
                                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                                    <div className="w-3 h-3 bg-white rounded-full" />
                                  </div>
                                  <h4 className="text-lg font-normal text-gray-900 font-system-ui">Visual Assessment</h4>
                                </div>
                                <div className="space-y-4">
                                  <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-blue-100">
                                    <span className="font-semibold text-gray-700 font-aktiv-grotesk">Color:</span>
                                    <span className="text-gray-900 font-aktiv-grotesk font-normal">{analysisData.color}</span>
                                  </div>
                                  <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-blue-100">
                                    <span className="font-semibold text-gray-700 font-aktiv-grotesk">Texture:</span>
                                    <span className="text-gray-900 font-aktiv-grotesk font-normal">{analysisData.texture}</span>
                                  </div>
                                </div>
                              </div>

                              {/* Classification */}
                              <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
                                <div className="flex items-center gap-3 mb-4">
                                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                                    <div className="w-3 h-3 bg-white rounded-full" />
                                  </div>
                                  <h4 className="text-lg font-normal text-gray-900 font-system-ui">Classification</h4>
                                </div>
                                <div className="space-y-4">
                                  <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-green-100">
                                    <span className="font-semibold text-gray-700 font-aktiv-grotesk">Grade:</span>
                                    <Badge variant="outline" className="font-aktiv-grotesk font-semibold border-[#91C059] text-[#91C059]">
                                      {analysisData.grade}
                                    </Badge>
                                  </div>
                                  <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-green-100">
                                    <span className="font-semibold text-gray-700 font-aktiv-grotesk">Origin:</span>
                                    <span className="text-gray-900 font-aktiv-grotesk font-normal">{analysisData.origin}</span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Right Column */}
                            <div className="space-y-6">
                              {/* Flavor Profile */}
                              {analysisData.flavor_profile && analysisData.flavor_profile.length > 0 && (
                                <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-6">
                                  <div className="flex items-center gap-3 mb-4">
                                    <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                                      <div className="w-3 h-3 bg-white rounded-full" />
                                    </div>
                                    <h4 className="text-lg font-normal text-gray-900 font-system-ui">Predicted Flavor Profile</h4>
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    {analysisData.flavor_profile.map((flavor, index) => (
                                      <Badge 
                                        key={`flavor-${index}-${flavor}`} 
                                        variant="secondary" 
                                        className="text-sm font-aktiv-grotesk font-semibold px-3 py-1 bg-white border border-purple-200 text-purple-700"
                                      >
                                        {flavor}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Quality Indicators */}
                              {analysisData.quality_indicators && analysisData.quality_indicators.length > 0 && (
                                <div className="bg-gradient-to-br from-amber-50 to-yellow-50 border border-amber-200 rounded-xl p-6">
                                  <div className="flex items-center gap-3 mb-4">
                                    <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center">
                                      <CheckCircle className="w-4 h-4 text-white" />
                                    </div>
                                    <h4 className="text-lg font-normal text-gray-900 font-system-ui">Quality Indicators</h4>
                                  </div>
                                  <div className="space-y-2">
                                    {analysisData.quality_indicators.map((indicator, index) => (
                                      <div key={`indicator-${index}-${indicator}`} className="flex items-center gap-3 p-2 bg-white rounded-lg border border-amber-100">
                                        <CheckCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                                        <span className="text-gray-800 font-aktiv-grotesk font-normal text-sm">{indicator}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Additional Notes */}
                          {analysisData.notes && (
                            <div className="p-6 bg-gradient-to-r from-gray-50 to-slate-50 border border-gray-200 rounded-xl">
                              <div className="flex items-center gap-3 mb-3">
                                <div className="w-6 h-6 bg-gray-500 rounded-full flex items-center justify-center">
                                  <div className="w-2 h-2 bg-white rounded-full" />
                                </div>
                                <h5 className="font-semibold text-gray-900 font-aktiv-grotesk text-lg">Additional Analysis Notes</h5>
                              </div>
                              <p className="text-gray-700 leading-relaxed font-aktiv-grotesk bg-white p-4 rounded-lg border border-gray-100">
                                {analysisData.notes}
                              </p>
                            </div>
                          )}
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}
                </div>
              )}
            </div>

            {isAnalyzing ? (
              <Card className="p-12 text-center bg-white/90 backdrop-blur-sm shadow-xl border-0">
                <div className="w-20 h-20 bg-gradient-to-br from-[#91C059]/20 to-[#7BA04A]/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Brain className="w-10 h-10 text-[#91C059] animate-pulse" />
                </div>
                <h3 className="text-2xl md:text-3xl font-normal leading-snug text-balance text-gray-900 mb-3 font-system-ui">
                  {activeTab === "photo" ? "Analyzing Your Photo..." : "Processing Your Description..."}
                </h3>
                <p className="text-gray-600 mb-6 font-aktiv-grotesk text-lg leading-relaxed">
                  {activeTab === "photo" 
                    ? "Our AI is examining your matcha image and comparing it against our database"
                    : "Parsing your description and finding the best matching products"
                  }
                </p>
                <div className="space-y-4">
                  <Progress value={75} className="w-64 mx-auto h-3" />
                  <p className="text-sm text-gray-500 font-aktiv-grotesk">
                    This usually takes 10-15 seconds...
                  </p>
                </div>
              </Card>
            ) : (
              <div className="space-y-6">
                {results.map((result, index) => (
                  <Card key={result.id} className="overflow-hidden hover:shadow-xl transition-all duration-300 bg-white/90 backdrop-blur-sm border-0 shadow-lg">
                    {/* Match Ranking Header */}
                    <div className="bg-gradient-to-r from-[#91C059]/10 to-[#7BA04A]/10 px-6 py-3 border-b border-[#91C059]/20">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[#91C059] text-white font-bold text-sm">
                            {index + 1}
                          </div>
                          <div>
                            <h3 className="text-lg font-normal text-gray-900 font-system-ui">
                              {index === 0 ? "Best Match" : `Match #${index + 1}`}
                            </h3>
                            <p className="text-sm text-gray-600 font-aktiv-grotesk">
                              {Math.round(result.confidence * 100)}% confidence match
                            </p>
                          </div>
                        </div>
                        {result.match_reasons && result.match_reasons.length > 0 ? (
                          <Dialog open={openMatchReasonsPopup === result.id} onOpenChange={(open) => setOpenMatchReasonsPopup(open ? result.id : null)}>
                            <DialogTrigger asChild>
                              <Badge
                                variant={index === 0 ? "default" : "secondary"}
                                className={`text-sm px-4 py-1 font-gt-maru-mono font-bold tracking-wide uppercase cursor-pointer hover:opacity-80 transition-opacity ${getConfidenceColor(result.confidence)}`}
                              >
                                {getConfidenceLabel(result.confidence)}
                              </Badge>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl bg-[#F5F1EB] border-0 shadow-2xl">
                              <DialogHeader className="pb-4">
                                <DialogTitle className="text-2xl font-normal text-gray-900 font-system-ui flex items-center gap-4">
                                  <div className="w-10 h-10 bg-gradient-to-br from-[#91C059] to-[#7BA04A] rounded-full flex items-center justify-center shadow-lg">
                                    <CheckCircle className="w-5 h-5 text-white" />
                                  </div>
                                  Why this matches your search
                                </DialogTitle>
                              </DialogHeader>
                              <div className="space-y-6">
                                <div className="bg-white/90 backdrop-blur-sm border border-[#91C059]/20 rounded-xl p-6 shadow-lg">
                                  <div className="space-y-4">
                                    {result.match_reasons.map((reason, reasonIndex) => (
                                      <div key={`reason-${reasonIndex}-${reason}`} className="flex items-center gap-4 text-sm font-aktiv-grotesk leading-relaxed">
                                        <div className="w-3 h-3 bg-[#91C059] rounded-full flex-shrink-0 shadow-sm" />
                                        <span className="text-gray-800 font-normal">{reason}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                <div className="text-center">
                                  <p className="text-sm text-gray-600 font-aktiv-grotesk">
                                    These factors contributed to the {Math.round(result.confidence * 100)}% match confidence
                                  </p>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                        ) : (
                          <Badge
                            variant={index === 0 ? "default" : "secondary"}
                            className={`text-sm px-4 py-1 font-gt-maru-mono font-bold tracking-wide uppercase ${getConfidenceColor(result.confidence)}`}
                          >
                            {getConfidenceLabel(result.confidence)}
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="p-6">
                      <div className="flex flex-col lg:flex-row gap-8">
                        {/* Product Image */}
                        <div className="w-full lg:w-64 h-64 lg:h-80 bg-gradient-to-br from-green-50 to-green-100 rounded-xl flex items-center justify-center border-2 border-green-200 shadow-inner">
                          <Leaf className="w-16 h-16 text-green-600" />
                        </div>

                        {/* Product Details */}
                        <div className="flex-1 space-y-6">
                          {/* Product Title & Brand */}
                          <div className="space-y-2">
                            <h4 className="text-2xl font-normal text-gray-900 font-system-ui leading-tight">
                              {result.name}
                            </h4>
                            <p className="text-lg text-gray-700 font-aktiv-grotesk leading-relaxed">
                              by {result.brand}
                            </p>
                          </div>

                          {/* Grade & Special Badges */}
                          <div className="flex flex-wrap items-center gap-2">
                            {result.ceremonial_grade && (
                              <Badge variant="outline" className="text-[#91C059] border-[#91C059] font-aktiv-grotesk font-semibold px-3 py-1">
                                Ceremonial Grade
                              </Badge>
                            )}
                            <Badge variant="secondary" className="font-aktiv-grotesk font-semibold px-3 py-1">
                              {result.grade}
                            </Badge>
                            {index === 0 && (
                              <Badge className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900 font-aktiv-grotesk font-bold px-3 py-1">
                                ⭐ Recommended
                              </Badge>
                            )}
                          </div>


                          {/* Key Information Grid */}
                          <div className="grid sm:grid-cols-3 gap-6">
                            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                              <MapPin className="w-5 h-5 text-[#91C059]" />
                              <div>
                                <p className="text-xs text-gray-500 font-aktiv-grotesk font-normal uppercase tracking-wide">Origin</p>
                                <p className="text-sm font-semibold text-gray-900 font-aktiv-grotesk">{result.origin}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                              <Star className="w-5 h-5 text-[#91C059]" />
                              <div>
                                <p className="text-xs text-gray-500 font-aktiv-grotesk font-normal uppercase tracking-wide">Grade</p>
                                <p className="text-sm font-semibold text-gray-900 font-aktiv-grotesk">{result.grade}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                              <DollarSign className="w-5 h-5 text-[#91C059]" />
                              <div>
                                <p className="text-xs text-gray-500 font-aktiv-grotesk font-normal uppercase tracking-wide">Price</p>
                                <p className="text-sm font-semibold text-gray-900 font-aktiv-grotesk">{result.price_range}</p>
                              </div>
                            </div>
                          </div>

                          {/* Flavor Profile */}
                          {result.flavor_profile && result.flavor_profile.length > 0 && (
                            <div className="space-y-3">
                              <h5 className="font-semibold text-gray-900 text-sm font-aktiv-grotesk uppercase tracking-wide">
                                Flavor Profile
                              </h5>
                              <div className="flex flex-wrap gap-2">
                                {result.flavor_profile.map((flavor, flavorIndex) => (
                                  <Badge key={`result-flavor-${flavorIndex}-${flavor}`} variant="outline" className="text-sm font-aktiv-grotesk font-normal px-3 py-1 border-[#91C059]/30 text-[#91C059]">
                                    {flavor}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Tasting Notes */}
                          {result.tasting_notes && (
                            <div className="space-y-2">
                              <h5 className="font-semibold text-gray-900 text-sm font-aktiv-grotesk uppercase tracking-wide">
                                Tasting Notes
                              </h5>
                              <p className="text-sm text-gray-700 leading-relaxed font-aktiv-grotesk bg-gray-50 p-4 rounded-lg">
                                {result.tasting_notes}
                              </p>
                            </div>
                          )}

                          {/* Action Buttons */}
                          <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200">
                            <Button
                              size="lg"
                              className="bg-[#91C059] text-white hover:bg-[#7BA04A] font-gt-maru-mono font-bold tracking-wide uppercase px-6 py-3 shadow-lg hover:shadow-xl transition-all duration-300"
                              asChild
                            >
                              <Link href={`/product/${result.id}`}>
                                View Full Details
                              </Link>
                            </Button>
                            <Button 
                              size="lg" 
                              variant="outline" 
                              className="font-gt-maru-mono font-bold tracking-wide uppercase px-6 py-3 border-[#91C059] text-[#91C059] hover:bg-[#91C059] hover:text-white transition-all duration-300"
                            >
                              <Heart className="w-4 h-4 mr-2" />
                              Save to Favorites
                            </Button>
                            {index === 0 && (
                              <Button 
                                size="lg" 
                                variant="secondary" 
                                className="font-gt-maru-mono font-bold tracking-wide uppercase px-6 py-3"
                              >
                                Find Similar
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}

                {results.length === 0 && !isAnalyzing && analysisData && (
                  <Card className="p-12 text-center bg-white/90 backdrop-blur-sm shadow-xl border-0">
                    <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Leaf className="w-10 h-10 text-gray-500" />
                    </div>
                    <h3 className="text-2xl md:text-3xl font-normal leading-snug text-balance text-gray-900 mb-3 font-system-ui">No Close Matches Found</h3>
                    <p className="text-gray-600 mb-6 font-aktiv-grotesk text-lg max-w-md mx-auto leading-relaxed">
                      We couldn't find products that closely match your {activeTab === "photo" ? "image" : "description"}. 
                      This might be a unique or rare variety not yet in our database.
                    </p>
                    <div className="space-y-4">
                      <Button 
                        size="lg"
                        variant="outline" 
                        className="font-gt-maru-mono font-bold tracking-wide uppercase px-8 py-3 border-[#91C059] text-[#91C059] hover:bg-[#91C059] hover:text-white transition-all duration-300"
                      >
                        Browse All Products
                      </Button>
                      <p className="text-sm text-gray-500 font-aktiv-grotesk">
                        Try adjusting your {activeTab === "photo" ? "photo" : "description"} or search with different terms
                      </p>
                    </div>
                  </Card>
                )}
              </div>
            )}
          </div>
        )}
        </div>
      </div>
    </div>
  )
}
