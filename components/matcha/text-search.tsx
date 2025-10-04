"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { Search, Loader2, Type } from "lucide-react"

interface TextSearchProps {
  onSearchStart?: () => void
  onSearchComplete?: (results: any) => void
}

export function TextSearch({ onSearchStart, onSearchComplete }: TextSearchProps) {
  const [searchText, setSearchText] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const { toast } = useToast()

  const handleSearch = async () => {
    if (!searchText.trim()) {
      toast({
        title: "Please enter a description",
        description: "Describe your matcha to help us find the best match.",
        variant: "destructive",
      })
      return
    }

    try {
      setIsSearching(true)
      onSearchStart?.()

      const response = await fetch("/api/search-matcha", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ description: searchText.trim() }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Search failed")
      }

      const results = await response.json()

      toast({
        title: "Search complete!",
        description: `Found ${results.matches?.length || 0} matching products.`,
      })

      onSearchComplete?.(results)
    } catch (error) {
      console.error("Search failed:", error)
      toast({
        title: "Search failed",
        description: error instanceof Error ? error.message : "There was an error searching for products.",
        variant: "destructive",
      })
    } finally {
      setIsSearching(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      handleSearch()
    }
  }

  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
          <Type className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-foreground font-system-ui">Describe Your Matcha</h3>
          <p className="text-sm text-muted-foreground font-aktiv-grotesk">
            Tell us about the color, texture, flavor, or packaging
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <Textarea
          placeholder="e.g., 'Bright green powder, fine texture, umami flavor, ceremonial grade from Uji, Japan' or 'Dark green matcha in a gold tin with Japanese characters'"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          onKeyDown={handleKeyPress}
          className="min-h-[120px] resize-none text-base"
          disabled={isSearching}
        />

        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground font-aktiv-grotesk">
            Press Cmd+Enter (Mac) or Ctrl+Enter (Windows) to search
          </p>
          <Button
            onClick={handleSearch}
            disabled={isSearching || !searchText.trim()}
            className="bg-[#91C059] text-white hover:bg-[#7BA04A] font-gt-maru-mono font-bold tracking-wide uppercase px-6 py-2"
          >
            {isSearching ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Searching...
              </>
            ) : (
              <>
                <Search className="w-4 h-4 mr-2" />
                Find Match
              </>
            )}
          </Button>
        </div>
      </div>
    </Card>
  )
}
