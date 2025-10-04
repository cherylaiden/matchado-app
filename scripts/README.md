# Matcha App Database Setup Scripts

This directory contains SQL scripts to set up the complete database schema for your matcha discovery app in Supabase.

## Quick Setup

For the fastest setup, run the complete schema script:

```sql
-- Copy and paste the contents of 000_complete_schema_setup.sql
-- into your Supabase SQL editor and run it
```

## Individual Scripts

If you prefer to run scripts individually or need to modify specific parts:

### 1. `000_complete_schema_setup.sql` (RECOMMENDED)
- **Complete setup script** - runs everything in the correct order
- Creates all tables, policies, functions, triggers, and indexes
- Sets up storage buckets and sample data
- **Use this for new installations**

### 2. `001_create_users_table.sql`
- Creates the users table that extends `auth.users`
- Sets up RLS policies for user profiles
- Creates triggers for automatic profile creation on signup

### 3. `002_create_matcha_products.sql`
- Creates the matcha products catalog table
- Sets up image upload tracking
- Includes enhanced product attributes (organic, caffeine, certifications)

### 4. `003_create_storage_bucket.sql`
- Creates the storage bucket for matcha image uploads
- Sets up storage policies for user-specific access

### 5. `004_seed_matcha_products.sql`
- Inserts sample matcha products for testing
- Includes comprehensive product data with new fields

### 6. `005_create_user_engagement_tables.sql`
- Creates user engagement tables (shelf, reviews, stories)
- Enhanced with additional fields for better user experience

### 7. `006_create_analysis_and_preferences_tables.sql`
- Creates advanced features tables (analysis sessions, preferences, recommendations)
- Includes activity logging for analytics

## Database Schema Overview

### Core Tables
1. **`users`** - Extended user profiles with preferences
2. **`matcha_products`** - Comprehensive product catalog
3. **`matcha_image_uploads`** - Image upload management
4. **`matcha_shelf`** - Personal matcha collection
5. **`matcha_reviews`** - User reviews and ratings
6. **`matcha_stories`** - User-generated content and experiences

### Advanced Features
7. **`matcha_analysis_sessions`** - AI analysis tracking
8. **`user_preferences`** - Personalized settings
9. **`matcha_recommendations`** - AI-powered suggestions
10. **`user_activity_log`** - Activity tracking for analytics

## Setup Instructions

### Option 1: Complete Setup (Recommended)
1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Copy the contents of `000_complete_schema_setup.sql`
4. Paste and run the script
5. Verify all tables are created in the Table Editor

### Option 2: Step-by-Step Setup
1. Run scripts in numerical order (001, 002, 003, etc.)
2. Check for any errors after each script
3. Verify table creation in Table Editor

## Features Included

### Enhanced Product Attributes
- Organic certification tracking
- Caffeine content per serving
- Storage instructions and shelf life
- Multiple certification types (JAS, USDA, EU Organic)

### User Experience Improvements
- Favorite status for shelf items
- Consumption status tracking
- Purchase and expiry dates
- Enhanced review system with multiple scoring dimensions

### Advanced Functionality
- AI analysis session tracking
- User preference management
- Recommendation system
- Comprehensive activity logging

### Security & Performance
- Row Level Security (RLS) on all tables
- Strategic indexing for optimal performance
- User-specific data isolation
- Secure storage bucket policies

## Verification

After running the setup scripts, verify:

1. **Tables Created**: Check Table Editor for all 10 tables
2. **Policies Applied**: Verify RLS is enabled on all tables
3. **Storage Bucket**: Check Storage section for `matcha_uploads` bucket
4. **Sample Data**: Verify 5 sample products are inserted
5. **Functions**: Check Functions section for custom functions

## Troubleshooting

### Common Issues
- **Permission Errors**: Ensure you're running as a Supabase admin
- **Duplicate Tables**: Scripts use `CREATE TABLE IF NOT EXISTS`
- **Policy Conflicts**: Scripts will overwrite existing policies

### Reset Database
If you need to start over:
1. Drop all tables manually in Table Editor
2. Delete storage bucket in Storage section
3. Run the complete setup script again

## Next Steps

After database setup:
1. Update your app's environment variables with Supabase credentials
2. Test authentication flow
3. Verify image upload functionality
4. Test AI analysis features
5. Customize sample data as needed

## Support

If you encounter issues:
1. Check Supabase logs for error messages
2. Verify all scripts ran successfully
3. Ensure proper Supabase permissions
4. Check table structure matches expected schema

