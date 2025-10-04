#!/bin/bash

# Matcha App Database Deployment Script
# This script helps you deploy the database schema to Supabase

echo "🍵 Matcha App Database Setup"
echo "=============================="
echo ""

# Check if required tools are installed
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL client (psql) is not installed."
    echo "Please install PostgreSQL client tools first."
    exit 1
fi

# Check if environment variables are set
if [ -z "$SUPABASE_DB_URL" ]; then
    echo "❌ SUPABASE_DB_URL environment variable is not set."
    echo "Please set it to your Supabase database connection string."
    echo "Example: export SUPABASE_DB_URL='postgresql://postgres:[password]@[host]:5432/postgres'"
    exit 1
fi

echo "✅ PostgreSQL client found"
echo "✅ Database URL configured"
echo ""

# Ask for confirmation
read -p "Do you want to proceed with database setup? (y/N): " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Setup cancelled."
    exit 0
fi

echo ""
echo "🚀 Starting database setup..."
echo ""

# Function to run SQL file
run_sql_file() {
    local file=$1
    local description=$2
    
    echo "📝 $description..."
    if psql "$SUPABASE_DB_URL" -f "$file" > /dev/null 2>&1; then
        echo "   ✅ Success"
    else
        echo "   ❌ Failed"
        echo "   Please check the SQL file and try again."
        exit 1
    fi
}

# Run the complete setup script
run_sql_file "000_complete_schema_setup.sql" "Setting up complete database schema"

echo ""
echo "🎉 Database setup completed successfully!"
echo ""
echo "Next steps:"
echo "1. Verify tables are created in Supabase Table Editor"
echo "2. Check that RLS policies are applied"
echo "3. Verify storage bucket 'matcha_uploads' exists"
echo "4. Test your app with the new schema"
echo ""
echo "If you need to run individual scripts:"
echo "- Users table: 001_create_users_table.sql"
echo "- Products: 002_create_matcha_products.sql"
echo "- Storage: 003_create_storage_bucket.sql"
echo "- Sample data: 004_seed_matcha_products.sql"
echo "- Engagement: 005_create_user_engagement_tables.sql"
echo "- Advanced features: 006_create_analysis_and_preferences_tables.sql"
echo ""
echo "🍵 Happy matcha discovering!"

