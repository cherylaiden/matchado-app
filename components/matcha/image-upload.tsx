"use client"

import type React from "react"

import { useState, useCallback, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/hooks/use-toast"
import { Upload, X, Loader2 } from "lucide-react"
import Image from "next/image"

interface ImageUploadProps {
  onUploadComplete?: (imageUrl: string, uploadId: string) => void
  onAnalysisStart?: () => void
  onAnalysisComplete?: (results: any) => void
}

export function ImageUpload({ onUploadComplete, onAnalysisStart, onAnalysisComplete }: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const validateFile = (file: File): boolean => {
    // Check file type
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file type",
        description: "Please upload an image file (JPG, PNG, WebP)",
        variant: "destructive",
      })
      return false
    }

    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload an image smaller than 10MB",
        variant: "destructive",
      })
      return false
    }

    return true
  }

  const simulateUpload = async (file: File): Promise<{ path: string; uploadId: string } | null> => {
    try {
      const uploadId = `upload_${Date.now()}_${Math.random().toString(36).substring(2)}`
      const path = `temp/${uploadId}`

      return { path, uploadId }
    } catch (error) {
      console.error("Upload simulation failed:", error)
      toast({
        title: "Upload failed",
        description: "There was an error processing your image. Please try again.",
        variant: "destructive",
      })
      return null
    }
  }

  const analyzeWithGemini = async (file: File, uploadId: string) => {
    try {
      setIsAnalyzing(true)
      onAnalysisStart?.()

      const formData = new FormData()
      formData.append("image", file)
      formData.append("uploadId", uploadId)

      const response = await fetch("/api/analyze-matcha", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Analysis failed")
      }

      const results = await response.json()

      toast({
        title: "Analysis complete!",
        description: `Found ${results.matches?.length || 0} matching products from web search.`,
      })

      onAnalysisComplete?.(results)
      return results
    } catch (error) {
      console.error("Analysis failed:", error)
      toast({
        title: "Analysis failed",
        description: error instanceof Error ? error.message : "There was an error analyzing your image.",
        variant: "destructive",
      })
      return null
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleFileSelect = useCallback(
    async (file: File) => {
      if (!validateFile(file)) return

      setUploadedFile(file)
      setPreviewUrl(URL.createObjectURL(file))
      setIsUploading(true)
      setUploadProgress(0)

      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 100
          }
          return prev + 10
        })
      }, 100)

      const result = await simulateUpload(file)

      setUploadProgress(100)
      setIsUploading(false)

      if (result) {
        const publicUrl = previewUrl || URL.createObjectURL(file)

        toast({
          title: "Upload successful!",
          description: "Your matcha image has been uploaded. Starting AI analysis...",
        })

        onUploadComplete?.(publicUrl, result.uploadId)

        await analyzeWithGemini(file, result.uploadId)
      }
    },
    [toast, onUploadComplete, onAnalysisStart, onAnalysisComplete, previewUrl],
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)

      const files = Array.from(e.dataTransfer.files)
      if (files.length > 0) {
        handleFileSelect(files[0])
      }
    },
    [handleFileSelect],
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files
      if (files && files.length > 0) {
        handleFileSelect(files[0])
      }
    },
    [handleFileSelect],
  )

  const clearUpload = () => {
    setPreviewUrl(null)
    setUploadedFile(null)
    setUploadProgress(0)
    setIsUploading(false)
    setIsAnalyzing(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <div className="space-y-6">
      {!previewUrl ? (
        <Card
          className={`p-16 border-2 border-dashed transition-all duration-300 cursor-pointer rounded-3xl ${
            isDragging
              ? "border-[#91C059] bg-[#91C059]/5 scale-105 shadow-xl"
              : "border-[#B8A796]/20 bg-white/10 hover:border-[#91C059]/60 hover:bg-white/30 hover:shadow-lg"
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="text-center space-y-4">
            <div
              className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto transition-all duration-300 ${
                isDragging ? "bg-[#91C059]/20 scale-110" : "bg-[#91C059]/10"
              }`}
            >
              <Upload className={`w-12 h-12 transition-colors duration-300 ${isDragging ? "text-[#91C059]" : "text-[#91C059]/70"}`} />
            </div>
            <div className="space-y-4">
              <h3 className="text-2xl font-semibold text-foreground font-system-ui">
                {isDragging ? "Drop it here" : "Share your matcha"}
              </h3>
              <p className="text-muted-foreground text-lg font-aktiv-grotesk">Drag and drop or click to explore</p>
              <p className="text-sm text-muted-foreground font-aktiv-grotesk">JPG, PNG, WebP • up to 10MB</p>
            </div>
            <Button type="button" className="bg-[#91C059] text-white hover:bg-[#7BA04A] font-gt-maru-mono font-bold tracking-wide uppercase px-8 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300">
              Upload Photo
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground font-system-ui">Uploaded Image</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearUpload}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
            <Image src={previewUrl || "/placeholder.svg"} alt="Uploaded matcha" fill className="object-cover" />
          </div>

          {uploadedFile && (
            <div className="text-sm text-muted-foreground space-y-1">
              <p>
                <strong>File:</strong> {uploadedFile.name}
              </p>
              <p>
                <strong>Size:</strong> {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          )}

          {isUploading && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Uploading...</span>
                <span className="text-foreground font-normal">{Math.round(uploadProgress)}%</span>
              </div>
              <Progress value={uploadProgress} className="h-2" />
            </div>
          )}

          {!isUploading && uploadProgress === 100 && isAnalyzing && (
            <div className="flex items-center gap-2 text-sm text-secondary">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Searching for matching matcha products...</span>
            </div>
          )}

          {!isUploading && !isAnalyzing && uploadProgress === 100 && (
            <div className="flex items-center gap-2 text-sm text-green-600 font-gt-maru-mono font-bold tracking-wide uppercase">
              <span>✓ Analysis complete!</span>
            </div>
          )}
        </Card>
      )}

      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileInputChange} className="hidden" />
    </div>
  )
}
