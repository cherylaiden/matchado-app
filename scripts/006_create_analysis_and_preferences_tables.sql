-- Create additional tables for enhanced matcha app functionality
-- This includes analysis sessions, user preferences, recommendations, and activity logging

-- Create matcha analysis sessions table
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

-- Create user preferences table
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

-- Create matcha recommendations table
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

-- Create user activity log table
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

-- Create updated_at trigger for user_preferences
CREATE OR REPLACE TRIGGER update_user_preferences_updated_at
  BEFORE UPDATE ON public.user_preferences
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_matcha_analysis_sessions_user_id ON public.matcha_analysis_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_matcha_analysis_sessions_upload_id ON public.matcha_analysis_sessions(upload_id);
CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON public.user_preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_user_preferences_key ON public.user_preferences(preference_key);
CREATE INDEX IF NOT EXISTS idx_matcha_recommendations_user_id ON public.matcha_recommendations(user_id);
CREATE INDEX IF NOT EXISTS idx_matcha_recommendations_product_id ON public.matcha_recommendations(product_id);
CREATE INDEX IF NOT EXISTS idx_matcha_recommendations_type ON public.matcha_recommendations(recommendation_type);
CREATE INDEX IF NOT EXISTS idx_user_activity_log_user_id ON public.user_activity_log(user_id);
CREATE INDEX IF NOT EXISTS idx_user_activity_log_type ON public.user_activity_log(activity_type);
CREATE INDEX IF NOT EXISTS idx_user_activity_log_created_at ON public.user_activity_log(created_at);
