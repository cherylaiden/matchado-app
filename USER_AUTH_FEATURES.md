# User Auth & Profiles Feature Implementation

This document outlines the implementation of the User Authentication and Profiles feature for the Matcha Discovery App.

## Overview

The feature provides comprehensive user management capabilities including:
- User registration and authentication
- Profile management
- Matcha Shelf (favorite matcha powders)
- Reviews system
- Stories sharing

## Database Schema

### Users Table
```sql
CREATE TABLE public.users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);
```

### Matcha Shelf Table
```sql
CREATE TABLE public.matcha_shelf (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.matcha_products(id) ON DELETE CASCADE,
  added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  notes TEXT,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  UNIQUE(user_id, product_id)
);
```

### Reviews Table
```sql
CREATE TABLE public.matcha_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.matcha_products(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  review_text TEXT NOT NULL,
  flavor_score INTEGER CHECK (flavor_score >= 1 AND flavor_score <= 5),
  quality_score INTEGER CHECK (quality_score >= 1 AND quality_score <= 5),
  value_score INTEGER CHECK (value_score >= 1 AND value_score <= 5),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);
```

### Stories Table
```sql
CREATE TABLE public.matcha_stories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  image_urls TEXT[],
  tags TEXT[],
  is_public BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Row Level Security (RLS)

All tables implement Row Level Security with the following policies:

- **Users**: Users can only access their own profile data
- **Matcha Shelf**: Users can only manage their own shelf items
- **Reviews**: Users can view all reviews but only manage their own
- **Stories**: Users can view public stories and their own private stories

## Authentication Features

### Supported Login Methods
- Email/Password authentication
- Google OAuth integration
- Automatic profile creation on signup

### Session Management
- Client-side session handling with Supabase
- Automatic session refresh
- Protected routes with client-side redirects

## Components

### Core Components

#### AuthProvider (`components/auth/auth-provider.tsx`)
- Central authentication context
- User state management
- Auth function providers

#### ProtectedRoute (`components/auth/protected-route.tsx`)
- Route protection wrapper
- Authentication state checking
- Automatic redirects

### Profile Components

#### ProfileForm (`components/profile/profile-form.tsx`)
- User profile editing
- Avatar management
- Account information display

#### MatchaShelf (`components/matcha/matcha-shelf.tsx`)
- Personal matcha collection
- Add/remove from shelf
- Rating and notes management

#### MatchaReviews (`components/matcha/matcha-reviews.tsx`)
- Review creation and editing
- Detailed scoring system
- Product-specific reviews

#### MatchaStories (`components/matcha/matcha-stories.tsx`)
- Story sharing platform
- Image and tag support
- Public/private story control

## API Functions

### Client-Side Functions (`lib/auth.ts`)

#### Profile Management
- `updateProfile()` - Update user profile information

#### Matcha Shelf
- `addToShelf()` - Add product to user's shelf
- `removeFromShelf()` - Remove product from shelf
- `updateShelfItem()` - Update shelf item details
- `getShelf()` - Retrieve user's shelf

#### Reviews
- `createReview()` - Create new review
- `updateReview()` - Update existing review
- `deleteReview()` - Delete review
- `getProductReviews()` - Get reviews for specific product
- `getUserReviews()` - Get user's reviews

#### Stories
- `createStory()` - Create new story
- `updateStory()` - Update existing story
- `deleteStory()` - Delete story
- `getPublicStories()` - Get public stories
- `getUserStories()` - Get user's stories

### Server-Side Functions (`lib/auth.ts`)

- `getUser()` - Get current user
- `getUserProfile()` - Get user profile data
- `getShelf()` - Get user's shelf (server-side)
- `getProductReviews()` - Get product reviews (server-side)
- `getPublicStories()` - Get public stories (server-side)

## Usage Examples

### Adding to Matcha Shelf
```typescript
const { addToShelf } = useAuth()

const handleAddToShelf = async (productId: string) => {
  const { data, error } = await addToShelf(productId, "Great matcha!", 5)
  if (!error) {
    // Successfully added to shelf
  }
}
```

### Creating a Review
```typescript
const { createReview } = useAuth()

const handleCreateReview = async () => {
  const { data, error } = await createReview(productId, {
    rating: 5,
    title: "Amazing quality!",
    review_text: "This matcha has incredible flavor...",
    flavor_score: 5,
    quality_score: 5,
    value_score: 4
  })
}
```

### Sharing a Story
```typescript
const { createStory } = useAuth()

const handleShareStory = async () => {
  const { data, error } = await createStory({
    title: "My Matcha Journey",
    content: "I discovered matcha when...",
    image_urls: ["https://example.com/image.jpg"],
    tags: ["discovery", "ceremonial"],
    is_public: true
  })
}
```

## Security Features

- Row Level Security (RLS) on all user data
- User authentication required for protected operations
- Data isolation between users
- Secure session management

## Environment Variables

Required environment variables:
```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=your_redirect_url
```

## Database Setup

Run the following SQL scripts in order:
1. `001_create_users_table.sql` - Users table and triggers
2. `002_create_matcha_products.sql` - Products table
3. `005_create_user_engagement_tables.sql` - Shelf, reviews, and stories tables

## Future Enhancements

- Email verification workflow
- Password reset functionality
- Social media integration
- Advanced profile customization
- User activity tracking
- Community features (following, likes, etc.)
- Notification system
- Advanced search and filtering

## Testing

The implementation includes:
- Error handling for all operations
- Loading states for better UX
- Toast notifications for user feedback
- Form validation
- Responsive design for mobile and desktop

## Performance Considerations

- Lazy loading of components
- Efficient database queries with proper indexing
- Client-side state management
- Optimistic updates for better UX
