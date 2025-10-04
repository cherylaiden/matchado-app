-- Create user engagement tables for matcha discovery app
-- This includes matcha shelf, reviews, and stories

-- Create matcha shelf table (user's favorite matcha powders)
CREATE TABLE IF NOT EXISTS public.matcha_shelf (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.matcha_products(id) ON DELETE CASCADE,
  added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  notes TEXT,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  favorite BOOLEAN DEFAULT false,
  consumption_status TEXT DEFAULT 'unopened' CHECK (consumption_status IN ('unopened', 'in_progress', 'finished', 'disliked')),
  purchase_date DATE,
  expiry_date DATE,
  UNIQUE(user_id, product_id)
);

-- Enable RLS
ALTER TABLE public.matcha_shelf ENABLE ROW LEVEL SECURITY;

-- Users can only access their own shelf items
CREATE POLICY "Users can view their own shelf items" 
ON public.matcha_shelf FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own shelf items" 
ON public.matcha_shelf FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own shelf items" 
ON public.matcha_shelf FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own shelf items" 
ON public.matcha_shelf FOR DELETE 
USING (auth.uid() = user_id);

-- Create reviews table
CREATE TABLE IF NOT EXISTS public.matcha_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.matcha_products(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  review_text TEXT NOT NULL,
  flavor_score INTEGER CHECK (flavor_score >= 1 AND flavor_score <= 5),
  quality_score INTEGER CHECK (quality_score >= 1 AND quality_score <= 5),
  value_score INTEGER CHECK (value_score >= 1 AND value_score <= 5),
  preparation_method TEXT, -- e.g., "Traditional whisking", "Latte", "Smoothie"
  serving_temperature TEXT, -- e.g., "Hot", "Cold", "Room temperature"
  is_verified_purchase BOOLEAN DEFAULT false,
  helpful_votes INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- Enable RLS
ALTER TABLE public.matcha_reviews ENABLE ROW LEVEL SECURITY;

-- Users can view all reviews
CREATE POLICY "Users can view all reviews" 
ON public.matcha_reviews FOR SELECT 
USING (true);

-- Users can only manage their own reviews
CREATE POLICY "Users can insert their own reviews" 
ON public.matcha_reviews FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own reviews" 
ON public.matcha_reviews FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reviews" 
ON public.matcha_reviews FOR DELETE 
USING (auth.uid() = user_id);

-- Create stories table (user's matcha experiences)
CREATE TABLE IF NOT EXISTS public.matcha_stories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  image_urls TEXT[],
  tags TEXT[],
  is_public BOOLEAN DEFAULT true,
  story_type TEXT DEFAULT 'experience' CHECK (story_type IN ('experience', 'recipe', 'review', 'tutorial')),
  related_product_id UUID REFERENCES public.matcha_products(id),
  location TEXT,
  mood TEXT, -- e.g., "Relaxed", "Energized", "Focused"
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.matcha_stories ENABLE ROW LEVEL SECURITY;

-- Users can view public stories and their own private stories
CREATE POLICY "Users can view public stories and own private stories" 
ON public.matcha_stories FOR SELECT 
USING (is_public = true OR auth.uid() = user_id);

-- Users can only manage their own stories
CREATE POLICY "Users can insert their own stories" 
ON public.matcha_stories FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own stories" 
ON public.matcha_stories FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own stories" 
ON public.matcha_stories FOR DELETE 
USING (auth.uid() = user_id);

-- Create updated_at triggers
CREATE OR REPLACE FUNCTION update_reviews_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_matcha_reviews_updated_at 
BEFORE UPDATE ON public.matcha_reviews 
FOR EACH ROW EXECUTE FUNCTION update_reviews_updated_at();

CREATE OR REPLACE FUNCTION update_stories_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_matcha_stories_updated_at 
BEFORE UPDATE ON public.matcha_stories 
FOR EACH ROW EXECUTE FUNCTION update_stories_updated_at();

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_matcha_shelf_user_id ON public.matcha_shelf(user_id);
CREATE INDEX IF NOT EXISTS idx_matcha_shelf_product_id ON public.matcha_shelf(product_id);
CREATE INDEX IF NOT EXISTS idx_matcha_shelf_favorite ON public.matcha_shelf(favorite);
CREATE INDEX IF NOT EXISTS idx_matcha_reviews_user_id ON public.matcha_reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_matcha_reviews_product_id ON public.matcha_reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_matcha_reviews_rating ON public.matcha_reviews(rating);
CREATE INDEX IF NOT EXISTS idx_matcha_reviews_created_at ON public.matcha_reviews(created_at);
CREATE INDEX IF NOT EXISTS idx_matcha_stories_user_id ON public.matcha_stories(user_id);
CREATE INDEX IF NOT EXISTS idx_matcha_stories_public ON public.matcha_stories(is_public, created_at);
CREATE INDEX IF NOT EXISTS idx_matcha_stories_type ON public.matcha_stories(story_type);
CREATE INDEX IF NOT EXISTS idx_matcha_stories_tags ON public.matcha_stories USING GIN(tags);
