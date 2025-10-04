-- Create matcha products table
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

-- Create matcha image uploads table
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

-- Create updated_at trigger for matcha_products
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_matcha_products_updated_at 
BEFORE UPDATE ON public.matcha_products 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_matcha_products_brand ON public.matcha_products(brand);
CREATE INDEX IF NOT EXISTS idx_matcha_products_grade ON public.matcha_products(grade);
CREATE INDEX IF NOT EXISTS idx_matcha_products_origin ON public.matcha_products(origin);
CREATE INDEX IF NOT EXISTS idx_matcha_products_ceremonial_grade ON public.matcha_products(ceremonial_grade);
CREATE INDEX IF NOT EXISTS idx_matcha_products_organic ON public.matcha_products(organic);

-- Create indexes for image uploads
CREATE INDEX IF NOT EXISTS idx_matcha_image_uploads_user_id ON public.matcha_image_uploads(user_id);
CREATE INDEX IF NOT EXISTS idx_matcha_image_uploads_status ON public.matcha_image_uploads(analysis_status);
CREATE INDEX IF NOT EXISTS idx_matcha_image_uploads_created_at ON public.matcha_image_uploads(created_at);
