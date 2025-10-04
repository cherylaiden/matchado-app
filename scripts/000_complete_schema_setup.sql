-- =====================================================
-- COMPLETE SUPABASE SCHEMA SETUP FOR MATCHA APP
-- =====================================================
-- This script sets up the complete database schema for the matcha discovery app
-- Run this script in your Supabase SQL editor to set up all tables, policies, and functions

-- =====================================================
-- 1. USERS TABLE (extends auth.users)
-- =====================================================

CREATE TABLE IF NOT EXISTS public.users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  avatar_url TEXT,
  bio TEXT,
  location TEXT,
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Create policies for users table
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- =====================================================
-- 2. MATCHA PRODUCTS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS public.matcha_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  origin TEXT,
  grade TEXT CHECK (grade IN ('Ceremonial', 'Premium', 'Culinary', 'Cafe Grade', 'Barista Blend')),
  flavor_profile TEXT[],
  tasting_notes TEXT,
  price_range TEXT,
  purchase_url TEXT,
  image_url TEXT,
  description TEXT,
  ceremonial_grade BOOLEAN DEFAULT false,
  organic BOOLEAN DEFAULT false,
  caffeine_content INTEGER, -- mg per serving
  serving_size TEXT, -- e.g., "1 tsp", "2g"
  storage_instructions TEXT,
  shelf_life TEXT,
  certifications TEXT[], -- e.g., ['Organic', 'JAS', 'EU Organic']
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.matcha_products ENABLE ROW LEVEL SECURITY;

-- Allow everyone to read matcha products (public data)
CREATE POLICY "Allow public read access to matcha products" 
ON public.matcha_products FOR SELECT 
USING (true);

-- Only authenticated users can suggest new products (for future admin features)
CREATE POLICY "Allow authenticated users to insert matcha products" 
ON public.matcha_products FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

-- =====================================================
-- 3. MATCHA IMAGE UPLOADS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS public.matcha_image_uploads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  image_path TEXT NOT NULL,
  original_filename TEXT,
  file_size INTEGER,
  mime_type TEXT,
  analysis_result JSONB,
  matched_product_id UUID REFERENCES public.matcha_products(id),
  confidence_score DECIMAL(3,2),
  analysis_status TEXT DEFAULT 'pending' CHECK (analysis_status IN ('pending', 'processing', 'completed', 'failed')),
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.matcha_image_uploads ENABLE ROW LEVEL SECURITY;

-- Users can only access their own uploads
CREATE POLICY "Users can view their own uploads" 
ON public.matcha_image_uploads FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own uploads" 
ON public.matcha_image_uploads FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own uploads" 
ON public.matcha_image_uploads FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own uploads" 
ON public.matcha_image_uploads FOR DELETE 
USING (auth.uid() = user_id);

-- =====================================================
-- 4. MATCHA SHELF TABLE (user's favorite matcha powders)
-- =====================================================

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

-- =====================================================
-- 5. MATCHA REVIEWS TABLE
-- =====================================================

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

-- =====================================================
-- 6. MATCHA STORIES TABLE (user's matcha experiences)
-- =====================================================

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

-- =====================================================
-- 7. MATCHA ANALYSIS SESSIONS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS public.matcha_analysis_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  upload_id UUID NOT NULL REFERENCES public.matcha_image_uploads(id) ON DELETE CASCADE,
  analysis_type TEXT DEFAULT 'packaging' CHECK (analysis_type IN ('packaging', 'powder', 'color', 'texture')),
  input_data JSONB, -- Original image metadata
  analysis_result JSONB, -- Full analysis results
  confidence_score DECIMAL(3,2),
  processing_time_ms INTEGER,
  model_version TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.matcha_analysis_sessions ENABLE ROW LEVEL SECURITY;

-- Users can only access their own analysis sessions
CREATE POLICY "Users can view their own analysis sessions" 
ON public.matcha_analysis_sessions FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own analysis sessions" 
ON public.matcha_analysis_sessions FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- =====================================================
-- 8. USER PREFERENCES TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS public.user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  preference_key TEXT NOT NULL,
  preference_value JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, preference_key)
);

-- Enable RLS
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

-- Users can only access their own preferences
CREATE POLICY "Users can view their own preferences" 
ON public.user_preferences FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own preferences" 
ON public.user_preferences FOR ALL 
USING (auth.uid() = user_id);

-- =====================================================
-- 9. MATCHA RECOMMENDATIONS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS public.matcha_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.matcha_products(id) ON DELETE CASCADE,
  recommendation_reason TEXT,
  confidence_score DECIMAL(3,2),
  recommendation_type TEXT DEFAULT 'ai' CHECK (recommendation_type IN ('ai', 'collaborative', 'content_based')),
  is_viewed BOOLEAN DEFAULT false,
  is_acted_upon BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.matcha_recommendations ENABLE ROW LEVEL SECURITY;

-- Users can only access their own recommendations
CREATE POLICY "Users can view their own recommendations" 
ON public.matcha_recommendations FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own recommendations" 
ON public.matcha_recommendations FOR UPDATE 
USING (auth.uid() = user_id);

-- =====================================================
-- 10. USER ACTIVITY LOG TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS public.user_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  activity_data JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.user_activity_log ENABLE ROW LEVEL SECURITY;

-- Users can only access their own activity
CREATE POLICY "Users can view their own activity" 
ON public.user_activity_log FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own activity" 
ON public.user_activity_log FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- =====================================================
-- FUNCTIONS AND TRIGGERS
-- =====================================================

-- Function to handle user profile creation on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc'::text, NOW());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to log user activity
CREATE OR REPLACE FUNCTION public.log_user_activity(
  activity_type TEXT,
  activity_data JSONB DEFAULT '{}'
)
RETURNS VOID AS $$
BEGIN
  INSERT INTO public.user_activity_log (user_id, activity_type, activity_data)
  VALUES (auth.uid(), activity_type, activity_data);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- TRIGGERS
-- =====================================================

-- Trigger to automatically create profile on signup
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Triggers to automatically update updated_at
CREATE OR REPLACE TRIGGER handle_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE TRIGGER update_matcha_products_updated_at 
  BEFORE UPDATE ON public.matcha_products 
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE TRIGGER update_matcha_reviews_updated_at 
  BEFORE UPDATE ON public.matcha_reviews 
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE TRIGGER update_matcha_stories_updated_at 
  BEFORE UPDATE ON public.matcha_stories 
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE TRIGGER update_user_preferences_updated_at
  BEFORE UPDATE ON public.user_preferences
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Users table indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);

-- Matcha products indexes
CREATE INDEX IF NOT EXISTS idx_matcha_products_brand ON public.matcha_products(brand);
CREATE INDEX IF NOT EXISTS idx_matcha_products_grade ON public.matcha_products(grade);
CREATE INDEX IF NOT EXISTS idx_matcha_products_origin ON public.matcha_products(origin);
CREATE INDEX IF NOT EXISTS idx_matcha_products_ceremonial_grade ON public.matcha_products(ceremonial_grade);
CREATE INDEX IF NOT EXISTS idx_matcha_products_organic ON public.matcha_products(organic);

-- Image uploads indexes
CREATE INDEX IF NOT EXISTS idx_matcha_image_uploads_user_id ON public.matcha_image_uploads(user_id);
CREATE INDEX IF NOT EXISTS idx_matcha_image_uploads_status ON public.matcha_image_uploads(analysis_status);
CREATE INDEX IF NOT EXISTS idx_matcha_image_uploads_created_at ON public.matcha_image_uploads(created_at);

-- Shelf indexes
CREATE INDEX IF NOT EXISTS idx_matcha_shelf_user_id ON public.matcha_shelf(user_id);
CREATE INDEX IF NOT EXISTS idx_matcha_shelf_product_id ON public.matcha_shelf(product_id);
CREATE INDEX IF NOT EXISTS idx_matcha_shelf_favorite ON public.matcha_shelf(favorite);

-- Reviews indexes
CREATE INDEX IF NOT EXISTS idx_matcha_reviews_user_id ON public.matcha_reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_matcha_reviews_product_id ON public.matcha_reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_matcha_reviews_rating ON public.matcha_reviews(rating);
CREATE INDEX IF NOT EXISTS idx_matcha_reviews_created_at ON public.matcha_reviews(created_at);

-- Stories indexes
CREATE INDEX IF NOT EXISTS idx_matcha_stories_user_id ON public.matcha_stories(user_id);
CREATE INDEX IF NOT EXISTS idx_matcha_stories_public ON public.matcha_stories(is_public, created_at);
CREATE INDEX IF NOT EXISTS idx_matcha_stories_type ON public.matcha_stories(story_type);
CREATE INDEX IF NOT EXISTS idx_matcha_stories_tags ON public.matcha_stories USING GIN(tags);

-- Analysis sessions indexes
CREATE INDEX IF NOT EXISTS idx_matcha_analysis_sessions_user_id ON public.matcha_analysis_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_matcha_analysis_sessions_upload_id ON public.matcha_analysis_sessions(upload_id);

-- User preferences indexes
CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON public.user_preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_user_preferences_key ON public.user_preferences(preference_key);

-- Recommendations indexes
CREATE INDEX IF NOT EXISTS idx_matcha_recommendations_user_id ON public.matcha_recommendations(user_id);
CREATE INDEX IF NOT EXISTS idx_matcha_recommendations_product_id ON public.matcha_recommendations(product_id);
CREATE INDEX IF NOT EXISTS idx_matcha_recommendations_type ON public.matcha_recommendations(recommendation_type);

-- Activity log indexes
CREATE INDEX IF NOT EXISTS idx_user_activity_log_user_id ON public.user_activity_log(user_id);
CREATE INDEX IF NOT EXISTS idx_user_activity_log_type ON public.user_activity_log(activity_type);
CREATE INDEX IF NOT EXISTS idx_user_activity_log_created_at ON public.user_activity_log(created_at);

-- =====================================================
-- STORAGE BUCKET SETUP
-- =====================================================

-- Create storage bucket for matcha uploads
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'matcha_uploads', 
  'matcha_uploads', 
  false, 
  10485760, -- 10MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
);

-- Set up storage policies
-- Users can upload to their own folder
CREATE POLICY "Users can upload matcha images" 
ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'matcha_uploads' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can view their own uploads
CREATE POLICY "Users can view their own matcha images" 
ON storage.objects FOR SELECT USING (
  bucket_id = 'matcha_uploads' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can delete their own uploads
CREATE POLICY "Users can delete their own matcha images" 
ON storage.objects FOR DELETE USING (
  bucket_id = 'matcha_uploads' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- =====================================================
-- SAMPLE DATA INSERTION
-- =====================================================

-- Insert sample matcha products
INSERT INTO public.matcha_products (name, brand, origin, grade, flavor_profile, tasting_notes, price_range, ceremonial_grade, organic, caffeine_content, serving_size, storage_instructions, shelf_life, certifications, description) VALUES
('Ceremonial Grade Matcha', 'Ippodo Tea', 'Uji, Kyoto', 'Ceremonial', ARRAY['umami', 'sweet', 'vegetal'], 'Rich umami flavor with natural sweetness and no bitterness. Vibrant green color with smooth, creamy texture.', '$30-50', true, true, 35, '1 tsp (2g)', 'Store in a cool, dry place away from direct sunlight. Refrigerate after opening.', '24 months unopened, 6 months after opening', ARRAY['Organic', 'JAS', 'EU Organic'], 'Premium ceremonial grade matcha from the historic tea gardens of Uji, perfect for traditional tea ceremony.'),

('Organic Culinary Matcha', 'DoMatcha', 'Nishio, Aichi', 'Culinary', ARRAY['earthy', 'slightly bitter', 'grassy'], 'Strong, robust flavor ideal for cooking and baking. Bright green color with good mixing properties.', '$15-25', false, true, 30, '1 tsp (2g)', 'Store in a cool, dry place. Keep container tightly sealed.', '18 months unopened, 4 months after opening', ARRAY['Organic', 'USDA Organic'], 'High-quality organic culinary matcha perfect for lattes, smoothies, and desserts.'),

('Premium Koicha Matcha', 'Marukyu Koyamaen', 'Uji, Kyoto', 'Ceremonial', ARRAY['complex', 'umami', 'floral'], 'Exceptionally smooth with complex layers of flavor. Deep jade color and luxurious mouthfeel.', '$80-120', true, false, 40, '1.5 tsp (3g)', 'Store in refrigerator in an airtight container. Avoid exposure to light and moisture.', '36 months unopened, 12 months after opening', ARRAY['JAS'], 'Ultra-premium matcha for thick tea (koicha) preparation, representing the pinnacle of Japanese tea craftsmanship.'),

('Daily Matcha', 'Encha', 'Uji, Kyoto', 'Premium', ARRAY['balanced', 'mild', 'fresh'], 'Well-balanced flavor profile suitable for daily consumption. Good color and moderate sweetness.', '$25-35', false, true, 25, '1 tsp (2g)', 'Store in a cool, dry place. Refrigerate after opening for best freshness.', '24 months unopened, 8 months after opening', ARRAY['Organic', 'USDA Organic'], 'High-quality matcha for everyday enjoyment, perfect balance of flavor and value.'),

('Barista Blend Matcha', 'Jade Leaf', 'Kagoshima', 'Cafe Grade', ARRAY['bold', 'creamy', 'smooth'], 'Specially formulated for milk-based drinks. Strong flavor that cuts through dairy with excellent foam stability.', '$20-30', false, false, 35, '1.5 tsp (3g)', 'Store in a cool, dry place. Keep container sealed to maintain freshness.', '18 months unopened, 6 months after opening', ARRAY['JAS'], 'Professional-grade matcha designed specifically for cafes and baristas, excellent for lattes and frappes.');

-- =====================================================
-- SCHEMA SETUP COMPLETE
-- =====================================================
-- Your matcha app database is now fully configured with:
-- - 10 core tables with comprehensive schemas
-- - Row Level Security (RLS) policies for data protection
-- - Performance indexes for optimal query performance
-- - Storage bucket configuration for image uploads
-- - Sample data for testing
-- - Automatic triggers for user management and timestamps
