-- Create storage bucket for matcha uploads
INSERT INTO storage.buckets (id, name, public)
VALUES ('matcha_uploads', 'matcha_uploads', false);

-- Set up storage policies
-- Users can upload to their own folder
CREATE POLICY "Users can upload matcha images" 
ON storage.objects FOR INSERT 
WITH CHECK (
  bucket_id = 'matcha_uploads' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can view their own uploads
CREATE POLICY "Users can view their own matcha images" 
ON storage.objects FOR SELECT 
USING (
  bucket_id = 'matcha_uploads' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can delete their own uploads
CREATE POLICY "Users can delete their own matcha images" 
ON storage.objects FOR DELETE 
USING (
  bucket_id = 'matcha_uploads' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);
