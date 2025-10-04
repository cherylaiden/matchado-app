-- Seed some sample reviews for testing aggregated review functionality
-- This script adds sample reviews to existing products

-- First, let's get the product IDs from existing products
-- We'll add reviews for the first few products

-- Note: This script assumes you have products in your matcha_products table
-- and at least one user in your auth.users table

-- Add sample reviews (you'll need to replace the user_id with an actual user ID from your auth.users table)
-- For testing purposes, you can create a test user first

-- Sample reviews for testing (replace 'your-user-id-here' with actual user ID)
INSERT INTO public.matcha_reviews (user_id, product_id, rating, title, review_text, flavor_score, quality_score, value_score, preparation_method, serving_temperature, is_verified_purchase) 
SELECT 
  (SELECT id FROM auth.users LIMIT 1), -- Get first user
  (SELECT id FROM public.matcha_products WHERE name LIKE '%Ceremonial Grade Matcha%' LIMIT 1), -- First product
  5,
  'Exceptional quality',
  'This matcha has an incredible umami flavor with perfect sweetness. The color is vibrant and the texture is smooth. Highly recommend for traditional tea ceremony.',
  5,
  5,
  4,
  'Traditional whisking',
  'Hot',
  true
WHERE EXISTS (SELECT 1 FROM auth.users LIMIT 1) AND EXISTS (SELECT 1 FROM public.matcha_products WHERE name LIKE '%Ceremonial Grade Matcha%');

INSERT INTO public.matcha_reviews (user_id, product_id, rating, title, review_text, flavor_score, quality_score, value_score, preparation_method, serving_temperature, is_verified_purchase) 
SELECT 
  (SELECT id FROM auth.users LIMIT 1),
  (SELECT id FROM public.matcha_products WHERE name LIKE '%Ceremonial Grade Matcha%' LIMIT 1),
  4,
  'Great ceremonial matcha',
  'Very good quality matcha with nice umami notes. A bit pricey but worth it for special occasions.',
  4,
  5,
  3,
  'Traditional whisking',
  'Hot',
  true
WHERE EXISTS (SELECT 1 FROM auth.users LIMIT 1) AND EXISTS (SELECT 1 FROM public.matcha_products WHERE name LIKE '%Ceremonial Grade Matcha%');

INSERT INTO public.matcha_reviews (user_id, product_id, rating, title, review_text, flavor_score, quality_score, value_score, preparation_method, serving_temperature, is_verified_purchase) 
SELECT 
  (SELECT id FROM auth.users LIMIT 1),
  (SELECT id FROM public.matcha_products WHERE name LIKE '%Organic Culinary Matcha%' LIMIT 1),
  4,
  'Perfect for lattes',
  'Great for making matcha lattes and smoothies. Good value for the price and mixes well.',
  4,
  4,
  5,
  'Latte',
  'Hot',
  true
WHERE EXISTS (SELECT 1 FROM auth.users LIMIT 1) AND EXISTS (SELECT 1 FROM public.matcha_products WHERE name LIKE '%Organic Culinary Matcha%');

INSERT INTO public.matcha_reviews (user_id, product_id, rating, title, review_text, flavor_score, quality_score, value_score, preparation_method, serving_temperature, is_verified_purchase) 
SELECT 
  (SELECT id FROM auth.users LIMIT 1),
  (SELECT id FROM public.matcha_products WHERE name LIKE '%Organic Culinary Matcha%' LIMIT 1),
  3,
  'Decent culinary matcha',
  'Good for cooking and baking. Has a strong flavor that works well in recipes.',
  3,
  4,
  4,
  'Smoothie',
  'Cold',
  true
WHERE EXISTS (SELECT 1 FROM auth.users LIMIT 1) AND EXISTS (SELECT 1 FROM public.matcha_products WHERE name LIKE '%Organic Culinary Matcha%');

INSERT INTO public.matcha_reviews (user_id, product_id, rating, title, review_text, flavor_score, quality_score, value_score, preparation_method, serving_temperature, is_verified_purchase) 
SELECT 
  (SELECT id FROM auth.users LIMIT 1),
  (SELECT id FROM public.matcha_products WHERE name LIKE '%Premium Koicha Matcha%' LIMIT 1),
  5,
  'Outstanding premium matcha',
  'This is truly exceptional matcha. The complexity of flavors is incredible and the texture is luxurious. Worth every penny.',
  5,
  5,
  4,
  'Traditional whisking',
  'Hot',
  true
WHERE EXISTS (SELECT 1 FROM auth.users LIMIT 1) AND EXISTS (SELECT 1 FROM public.matcha_products WHERE name LIKE '%Premium Koicha Matcha%');

INSERT INTO public.matcha_reviews (user_id, product_id, rating, title, review_text, flavor_score, quality_score, value_score, preparation_method, serving_temperature, is_verified_purchase) 
SELECT 
  (SELECT id FROM auth.users LIMIT 1),
  (SELECT id FROM public.matcha_products WHERE name LIKE '%Daily Matcha%' LIMIT 1),
  4,
  'Great daily matcha',
  'Perfect for everyday use. Good balance of flavor and value. Makes a great morning cup.',
  4,
  4,
  5,
  'Traditional whisking',
  'Hot',
  true
WHERE EXISTS (SELECT 1 FROM auth.users LIMIT 1) AND EXISTS (SELECT 1 FROM public.matcha_products WHERE name LIKE '%Daily Matcha%');

-- Add a few more reviews to get better aggregation data
INSERT INTO public.matcha_reviews (user_id, product_id, rating, title, review_text, flavor_score, quality_score, value_score, preparation_method, serving_temperature, is_verified_purchase) 
SELECT 
  (SELECT id FROM auth.users LIMIT 1),
  (SELECT id FROM public.matcha_products WHERE name LIKE '%Ceremonial Grade Matcha%' LIMIT 1),
  5,
  'Amazing ceremonial matcha',
  'The best ceremonial matcha I have tried. Perfect for tea ceremony with incredible depth of flavor.',
  5,
  5,
  5,
  'Traditional whisking',
  'Hot',
  true
WHERE EXISTS (SELECT 1 FROM auth.users LIMIT 1) AND EXISTS (SELECT 1 FROM public.matcha_products WHERE name LIKE '%Ceremonial Grade Matcha%');

INSERT INTO public.matcha_reviews (user_id, product_id, rating, title, review_text, flavor_score, quality_score, value_score, preparation_method, serving_temperature, is_verified_purchase) 
SELECT 
  (SELECT id FROM auth.users LIMIT 1),
  (SELECT id FROM public.matcha_products WHERE name LIKE '%Daily Matcha%' LIMIT 1),
  3,
  'Good but not exceptional',
  'Decent daily matcha but nothing special. Good value for the price though.',
  3,
  3,
  4,
  'Latte',
  'Hot',
  true
WHERE EXISTS (SELECT 1 FROM auth.users LIMIT 1) AND EXISTS (SELECT 1 FROM public.matcha_products WHERE name LIKE '%Daily Matcha%');

