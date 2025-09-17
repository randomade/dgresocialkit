# Customization Guide

This guide covers how to customize DGRE components to match your brand, create custom themes, and extend functionality for your specific social network needs.

## Theme Customization

### Color Scheme Customization

DGRE uses CSS custom properties for consistent theming. You can easily customize the entire color scheme by updating these variables.

#### Custom Color Palette

```css
/* src/styles/custom-theme.css */
:root {
  /* Brand Colors */
  --brand-primary: 142 76% 36%;      /* Deep forest green */
  --brand-secondary: 158 64% 52%;    /* Sage green */
  --brand-accent: 45 93% 58%;        /* Golden yellow */
  
  /* Override DGRE defaults */
  --primary: var(--brand-primary);
  --primary-foreground: 0 0% 100%;
  
  --secondary: var(--brand-secondary);
  --secondary-foreground: 0 0% 100%;
  
  --accent: var(--brand-accent);
  --accent-foreground: 222 84% 5%;
  
  /* Background variations */
  --background: 0 0% 100%;
  --card: 0 0% 100%;
  --muted: 210 40% 98%;
  
  /* Text colors */
  --foreground: 222 84% 5%;
  --muted-foreground: 215 16% 47%;
}

.dark {
  /* Dark theme overrides */
  --background: 222 84% 3%;
  --card: 222 84% 5%;
  --muted: 217 33% 17%;
  
  --foreground: 210 40% 98%;
  --muted-foreground: 215 20% 65%;
  
  /* Keep brand colors consistent */
  --primary: var(--brand-primary);
  --secondary: var(--brand-secondary);
  --accent: var(--brand-accent);
}
```

#### Industry-Specific Themes

**Healthcare Theme**
```css
:root {
  --primary: 200 98% 39%;        /* Medical blue */
  --secondary: 200 18% 46%;      /* Neutral gray-blue */
  --accent: 168 76% 42%;         /* Healthcare green */
  --destructive: 0 72% 51%;      /* Medical red */
  
  /* Softer backgrounds */
  --background: 210 17% 98%;
  --card: 0 0% 100%;
  --muted: 210 17% 96%;
}
```

**Education Theme**
```css
:root {
  --primary: 221 83% 53%;        /* Academic blue */
  --secondary: 48 96% 53%;       /* Scholarly gold */
  --accent: 142 71% 45%;         /* Knowledge green */
  
  /* Warm, inviting backgrounds */
  --background: 39 100% 99%;
  --card: 0 0% 100%;
  --muted: 39 100% 97%;
}
```

**Corporate Theme**
```css
:root {
  --primary: 214 32% 29%;        /* Corporate navy */
  --secondary: 213 17% 53%;      /* Professional gray */
  --accent: 20 90% 58%;          /* Corporate orange */
  
  /* Clean, professional backgrounds */
  --background: 0 0% 99%;
  --card: 0 0% 100%;
  --muted: 220 13% 96%;
}
```

### Typography Customization

#### Custom Font Integration

```css
/* Import custom fonts */
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

:root {
  /* Primary font for UI elements */
  --font-sans: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  
  /* Secondary font for content */
  --font-content: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  
  /* Monospace font for code */
  --font-mono: 'Fira Code', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
  
  /* Font sizes */
  --text-xs: 0.75rem;     /* 12px */
  --text-sm: 0.875rem;    /* 14px */
  --text-base: 1rem;      /* 16px */
  --text-lg: 1.125rem;    /* 18px */
  --text-xl: 1.25rem;     /* 20px */
  --text-2xl: 1.5rem;     /* 24px */
  --text-3xl: 1.875rem;   /* 30px */
  --text-4xl: 2.25rem;    /* 36px */
}

/* Apply fonts to components */
body {
  font-family: var(--font-sans);
}

.content-text {
  font-family: var(--font-content);
}

code, pre {
  font-family: var(--font-mono);
}
```

#### Typography Scales

```css
/* Modular typography scale */
:root {
  --type-scale-ratio: 1.25; /* Major third */
  
  /* Calculated sizes */
  --text-xs: calc(var(--text-base) / var(--type-scale-ratio) / var(--type-scale-ratio));
  --text-sm: calc(var(--text-base) / var(--type-scale-ratio));
  --text-base: 1rem;
  --text-lg: calc(var(--text-base) * var(--type-scale-ratio));
  --text-xl: calc(var(--text-lg) * var(--type-scale-ratio));
  --text-2xl: calc(var(--text-xl) * var(--type-scale-ratio));
  --text-3xl: calc(var(--text-2xl) * var(--type-scale-ratio));
}

/* Responsive typography */
@media (min-width: 640px) {
  :root {
    --text-base: 1.125rem; /* Larger base on bigger screens */
  }
}
```

## Component Customization

### Custom Post Card Variations

```typescript
// CustomPostCard.tsx
import { PostCard } from '@/components/PostCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface CustomPostCardProps extends PostCardProps {
  variant?: 'default' | 'featured' | 'announcement' | 'poll'
  customActions?: React.ReactNode
}

export function CustomPostCard({ 
  post, 
  variant = 'default', 
  customActions,
  ...props 
}: CustomPostCardProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case 'featured':
        return 'border-l-4 border-l-primary bg-primary/5'
      case 'announcement':
        return 'border-2 border-accent bg-accent/10'
      case 'poll':
        return 'bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20'
      default:
        return ''
    }
  }

  const getVariantBadge = () => {
    switch (variant) {
      case 'featured':
        return <Badge variant="default">Featured</Badge>
      case 'announcement':
        return <Badge variant="secondary">Announcement</Badge>
      case 'poll':
        return <Badge variant="outline">Poll</Badge>
      default:
        return null
    }
  }

  return (
    <div className={`relative ${getVariantStyles()}`}>
      {getVariantBadge() && (
        <div className="absolute top-2 right-2">
          {getVariantBadge()}
        </div>
      )}
      
      <PostCard post={post} {...props} />
      
      {/* Custom poll functionality */}
      {variant === 'poll' && post.pollOptions && (
        <div className="mt-4 space-y-2">
          {post.pollOptions.map((option, index) => (
            <Button
              key={index}
              variant="outline"
              className="w-full justify-between"
              onClick={() => handlePollVote(post.id, index)}
            >
              <span>{option.text}</span>
              <span className="text-sm text-muted-foreground">
                {option.votes} votes ({option.percentage}%)
              </span>
            </Button>
          ))}
        </div>
      )}
      
      {customActions && (
        <div className="mt-4 flex justify-end space-x-2">
          {customActions}
        </div>
      )}
    </div>
  )
}
```

### Custom Navigation Themes

```typescript
// ThemedNavigation.tsx
interface ThemedNavigationProps extends NavigationHeaderProps {
  theme?: 'minimal' | 'corporate' | 'creative' | 'gaming'
}

export function ThemedNavigation({ theme = 'minimal', ...props }: ThemedNavigationProps) {
  const getThemeClasses = () => {
    switch (theme) {
      case 'corporate':
        return 'bg-slate-900 text-white border-b-2 border-blue-500'
      case 'creative':
        return 'bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-white'
      case 'gaming':
        return 'bg-black text-green-400 border-b border-green-500/50'
      default:
        return 'bg-background/95 backdrop-blur'
    }
  }

  const getLogo = () => {
    switch (theme) {
      case 'corporate':
        return (
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded bg-blue-500 flex items-center justify-center">
              <span className="text-white font-bold text-sm">C</span>
            </div>
            <span className="font-semibold text-xl">CorpNet</span>
          </div>
        )
      case 'creative':
        return (
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-pink-400 to-purple-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">✨</span>
            </div>
            <span className="font-semibold text-xl">CreativeHub</span>
          </div>
        )
      case 'gaming':
        return (
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded bg-green-500/20 border border-green-500 flex items-center justify-center">
              <span className="text-green-400 font-bold text-sm">G</span>
            </div>
            <span className="font-mono text-xl text-green-400">GameNet</span>
          </div>
        )
      default:
        return (
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">D</span>
            </div>
            <span className="font-semibold text-xl">DGRE</span>
          </div>
        )
    }
  }

  return (
    <header className={`sticky top-0 z-50 w-full border-b ${getThemeClasses()}`}>
      <div className="container flex h-16 items-center px-4">
        {getLogo()}
        {/* Rest of navigation content */}
      </div>
    </header>
  )
}
```

## Layout Customization

### Custom Page Layouts

```typescript
// layouts/CommunityLayout.tsx
interface CommunityLayoutProps {
  children: React.ReactNode
  sidebar?: React.ReactNode
  header?: React.ReactNode
  showOnlineUsers?: boolean
}

export function CommunityLayout({ 
  children, 
  sidebar, 
  header,
  showOnlineUsers = true 
}: CommunityLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      {header}
      
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Sidebar */}
          {sidebar && (
            <aside className="lg:col-span-3">
              <div className="sticky top-20 space-y-4">
                {sidebar}
              </div>
            </aside>
          )}
          
          {/* Main Content */}
          <main className={sidebar ? "lg:col-span-6" : "lg:col-span-9"}>
            {children}
          </main>
          
          {/* Right Sidebar - Online Users */}
          {showOnlineUsers && (
            <aside className="lg:col-span-3">
              <div className="sticky top-20">
                <OnlineUsersList />
                <TrendingTopics />
                <CommunityStats />
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  )
}
```

### Responsive Grid Systems

```css
/* Custom grid system */
.dgre-grid {
  display: grid;
  gap: 1.5rem;
  grid-template-columns: 1fr;
}

@media (min-width: 768px) {
  .dgre-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .dgre-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (min-width: 1280px) {
  .dgre-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

/* Specialized layouts */
.dgre-masonry {
  column-count: 1;
  column-gap: 1.5rem;
}

@media (min-width: 640px) {
  .dgre-masonry {
    column-count: 2;
  }
}

@media (min-width: 1024px) {
  .dgre-masonry {
    column-count: 3;
  }
}

.dgre-masonry > * {
  break-inside: avoid;
  margin-bottom: 1.5rem;
}
```

## Feature Extensions

### Custom Reaction System

```typescript
// CustomReactions.tsx
const CUSTOM_REACTIONS = [
  { emoji: '👍', name: 'like', color: 'blue' },
  { emoji: '❤️', name: 'love', color: 'red' },
  { emoji: '😂', name: 'laugh', color: 'yellow' },
  { emoji: '😮', name: 'wow', color: 'orange' },
  { emoji: '😢', name: 'sad', color: 'gray' },
  { emoji: '😠', name: 'angry', color: 'red' },
  { emoji: '🔥', name: 'fire', color: 'orange' },
  { emoji: '💯', name: 'hundred', color: 'purple' }
]

interface CustomReactionPickerProps {
  postId: string
  onReact: (reaction: string) => void
  existingReactions: Array<{
    type: string
    count: number
    hasReacted: boolean
  }>
}

export function CustomReactionPicker({ 
  postId, 
  onReact, 
  existingReactions 
}: CustomReactionPickerProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="relative">
      {/* Reaction Summary */}
      <div className="flex items-center space-x-1">
        {existingReactions
          .filter(r => r.count > 0)
          .slice(0, 3)
          .map((reaction) => {
            const reactionConfig = CUSTOM_REACTIONS.find(r => r.name === reaction.type)
            if (!reactionConfig) return null

            return (
              <button
                key={reaction.type}
                onClick={() => onReact(reaction.type)}
                className={`
                  flex items-center space-x-1 px-2 py-1 rounded-full text-xs
                  border transition-colors
                  ${reaction.hasReacted 
                    ? `bg-${reactionConfig.color}-100 border-${reactionConfig.color}-300 text-${reactionConfig.color}-700` 
                    : 'bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200'
                  }
                `}
              >
                <span>{reactionConfig.emoji}</span>
                <span>{reaction.count}</span>
              </button>
            )
          })}

        {/* Add Reaction Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-1 rounded-full hover:bg-gray-100 transition-colors"
        >
          <PlusIcon className="h-4 w-4" />
        </button>
      </div>

      {/* Reaction Picker */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 bg-white border rounded-lg shadow-lg p-2 z-10">
          <div className="grid grid-cols-4 gap-2">
            {CUSTOM_REACTIONS.map((reaction) => (
              <button
                key={reaction.name}
                onClick={() => {
                  onReact(reaction.name)
                  setIsOpen(false)
                }}
                className="p-2 text-xl hover:bg-gray-100 rounded transition-colors"
                title={reaction.name}
              >
                {reaction.emoji}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
```

### Advanced Search Components

```typescript
// AdvancedSearch.tsx
interface SearchFilters {
  dateRange: 'day' | 'week' | 'month' | 'year' | 'all'
  contentType: 'all' | 'posts' | 'images' | 'videos'
  sortBy: 'relevance' | 'date' | 'popularity'
  tags: string[]
  users: string[]
}

export function AdvancedSearch({ onSearch }: { onSearch: (query: string, filters: SearchFilters) => void }) {
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<SearchFilters>({
    dateRange: 'all',
    contentType: 'all',
    sortBy: 'relevance',
    tags: [],
    users: []
  })
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  const handleSearch = () => {
    onSearch(query, filters)
  }

  return (
    <div className="space-y-4">
      {/* Main Search Bar */}
      <div className="relative">
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search posts, users, topics..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-9 pr-20"
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex space-x-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsFilterOpen(!isFilterOpen)}
          >
            <AdjustmentsHorizontalIcon className="h-4 w-4" />
          </Button>
          <Button size="sm" onClick={handleSearch}>
            Search
          </Button>
        </div>
      </div>

      {/* Advanced Filters */}
      {isFilterOpen && (
        <Card className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Date Range */}
            <div>
              <Label htmlFor="date-range">Date Range</Label>
              <Select
                value={filters.dateRange}
                onValueChange={(value) => 
                  setFilters(prev => ({ ...prev, dateRange: value as any }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="day">Past 24 hours</SelectItem>
                  <SelectItem value="week">Past week</SelectItem>
                  <SelectItem value="month">Past month</SelectItem>
                  <SelectItem value="year">Past year</SelectItem>
                  <SelectItem value="all">All time</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Content Type */}
            <div>
              <Label htmlFor="content-type">Content Type</Label>
              <Select
                value={filters.contentType}
                onValueChange={(value) => 
                  setFilters(prev => ({ ...prev, contentType: value as any }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All content</SelectItem>
                  <SelectItem value="posts">Posts only</SelectItem>
                  <SelectItem value="images">Images only</SelectItem>
                  <SelectItem value="videos">Videos only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Sort By */}
            <div>
              <Label htmlFor="sort-by">Sort By</Label>
              <Select
                value={filters.sortBy}
                onValueChange={(value) => 
                  setFilters(prev => ({ ...prev, sortBy: value as any }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="relevance">Relevance</SelectItem>
                  <SelectItem value="date">Most recent</SelectItem>
                  <SelectItem value="popularity">Most popular</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Tags */}
            <div>
              <Label htmlFor="tags">Tags</Label>
              <TagInput
                value={filters.tags}
                onChange={(tags) => setFilters(prev => ({ ...prev, tags }))}
                placeholder="Add tags..."
              />
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
```

## Brand Integration

### Logo Integration

```typescript
// BrandLogo.tsx
interface BrandLogoProps {
  variant?: 'full' | 'icon' | 'text'
  size?: 'sm' | 'md' | 'lg'
  theme?: 'light' | 'dark' | 'auto'
  className?: string
}

export function BrandLogo({ 
  variant = 'full', 
  size = 'md', 
  theme = 'auto',
  className = '' 
}: BrandLogoProps) {
  const getSizeClasses = () => {
    switch (size) {
      case 'sm': return 'h-6 w-auto'
      case 'lg': return 'h-12 w-auto'
      default: return 'h-8 w-auto'
    }
  }

  const getThemeClasses = () => {
    switch (theme) {
      case 'light': return 'text-white'
      case 'dark': return 'text-black'
      default: return 'text-foreground'
    }
  }

  if (variant === 'icon') {
    return (
      <div className={`${getSizeClasses()} ${className}`}>
        <YourIconComponent className={`h-full w-full ${getThemeClasses()}`} />
      </div>
    )
  }

  if (variant === 'text') {
    return (
      <span className={`font-bold ${size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-3xl' : 'text-xl'} ${getThemeClasses()} ${className}`}>
        YourBrand
      </span>
    )
  }

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <YourIconComponent className={`${getSizeClasses()} ${getThemeClasses()}`} />
      <span className={`font-bold ${size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-3xl' : 'text-xl'} ${getThemeClasses()}`}>
        YourBrand
      </span>
    </div>
  )
}
```

### Custom Branding Colors

```css
/* Brand-specific color system */
:root {
  /* Primary brand colors */
  --brand-primary-50: 240 100% 97%;
  --brand-primary-100: 240 100% 93%;
  --brand-primary-500: 240 100% 50%;
  --brand-primary-600: 240 100% 45%;
  --brand-primary-900: 240 100% 20%;

  /* Secondary brand colors */
  --brand-secondary-50: 120 60% 97%;
  --brand-secondary-100: 120 60% 93%;
  --brand-secondary-500: 120 60% 50%;
  --brand-secondary-600: 120 60% 45%;
  --brand-secondary-900: 120 60% 20%;

  /* Apply to DGRE system */
  --primary: var(--brand-primary-500);
  --primary-foreground: hsl(var(--brand-primary-50));
  
  --secondary: var(--brand-secondary-100);
  --secondary-foreground: hsl(var(--brand-secondary-900));
}

/* Brand-specific component styling */
.brand-header {
  background: linear-gradient(135deg, 
    hsl(var(--brand-primary-500)) 0%, 
    hsl(var(--brand-secondary-500)) 100%
  );
}

.brand-button {
  background: hsl(var(--brand-primary-500));
  color: hsl(var(--brand-primary-50));
  border: 1px solid hsl(var(--brand-primary-600));
}

.brand-button:hover {
  background: hsl(var(--brand-primary-600));
}
```

## Animation Customization

### Custom Animations

```css
/* Custom keyframe animations */
@keyframes slideInFromLeft {
  from {
    transform: translateX(-100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes bounceIn {
  0% {
    transform: scale(0.3);
    opacity: 0;
  }
  50% {
    transform: scale(1.05);
  }
  70% {
    transform: scale(0.9);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes pulse-glow {
  0%, 100% {
    box-shadow: 0 0 5px hsl(var(--primary));
  }
  50% {
    box-shadow: 0 0 20px hsl(var(--primary)), 0 0 30px hsl(var(--primary));
  }
}

/* Animation utilities */
.animate-slide-in-left {
  animation: slideInFromLeft 0.3s ease-out;
}

.animate-bounce-in {
  animation: bounceIn 0.5s ease-out;
}

.animate-pulse-glow {
  animation: pulse-glow 2s ease-in-out infinite;
}

/* Hover animations */
.hover-lift {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.hover-lift:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.12);
}

.hover-scale {
  transition: transform 0.2s ease;
}

.hover-scale:hover {
  transform: scale(1.05);
}
```

### Interactive Micro-animations

```typescript
// AnimatedComponents.tsx
import { motion, AnimatePresence } from 'framer-motion'

export function AnimatedPostCard({ post, ...props }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
    >
      <PostCard post={post} {...props} />
    </motion.div>
  )
}

export function AnimatedLikeButton({ isLiked, onClick, count }) {
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.95 }}
      className="flex items-center space-x-1"
    >
      <motion.div
        animate={{ 
          scale: isLiked ? [1, 1.3, 1] : 1,
          rotate: isLiked ? [0, -10, 10, 0] : 0
        }}
        transition={{ duration: 0.3 }}
      >
        <HeartIcon 
          className={`h-5 w-5 ${isLiked ? 'text-red-500 fill-current' : 'text-gray-500'}`} 
        />
      </motion.div>
      <AnimatePresence mode="wait">
        <motion.span
          key={count}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.2 }}
          className="text-sm"
        >
          {count}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  )
}
```

## Mobile Customization

### Mobile-Specific Layouts

```typescript
// MobileLayout.tsx
export function MobileLayout({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState('home')
  
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Mobile Header */}
      <header className="sticky top-0 z-50 bg-background border-b">
        <div className="flex items-center justify-between p-4">
          <BrandLogo variant="icon" size="sm" />
          <Button variant="ghost" size="icon">
            <BellIcon className="h-5 w-5" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="sticky bottom-0 bg-background border-t">
        <div className="grid grid-cols-5 py-2">
          {[
            { id: 'home', icon: HomeIcon, label: 'Home' },
            { id: 'search', icon: MagnifyingGlassIcon, label: 'Search' },
            { id: 'create', icon: PlusIcon, label: 'Create' },
            { id: 'notifications', icon: BellIcon, label: 'Notifications' },
            { id: 'profile', icon: UserIcon, label: 'Profile' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center py-2 px-1 text-xs ${
                activeTab === tab.id 
                  ? 'text-primary' 
                  : 'text-muted-foreground'
              }`}
            >
              <tab.icon className="h-5 w-5 mb-1" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
```

### Progressive Web App Features

```typescript
// PWAFeatures.tsx
export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [showInstall, setShowInstall] = useState(false)

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setShowInstall(true)
    }

    window.addEventListener('beforeinstallprompt', handler)
    
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return

    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    
    if (outcome === 'accepted') {
      setDeferredPrompt(null)
      setShowInstall(false)
    }
  }

  if (!showInstall) return null

  return (
    <Card className="fixed bottom-4 left-4 right-4 p-4 shadow-lg z-50">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold">Install App</h3>
          <p className="text-sm text-muted-foreground">
            Add to your home screen for quick access
          </p>
        </div>
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowInstall(false)}
          >
            Later
          </Button>
          <Button size="sm" onClick={handleInstall}>
            Install
          </Button>
        </div>
      </div>
    </Card>
  )
}
```

## Testing Custom Components

### Component Testing Setup

```typescript
// custom-component.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { CustomPostCard } from '../CustomPostCard'

const mockPost = {
  id: '1',
  author: { name: 'Test User', username: 'testuser' },
  content: 'Test post content',
  timestamp: '1h',
  likes: 5,
  comments: 2,
  shares: 1
}

describe('CustomPostCard', () => {
  test('renders featured variant correctly', () => {
    render(<CustomPostCard post={mockPost} variant="featured" />)
    
    expect(screen.getByText('Featured')).toBeInTheDocument()
    expect(screen.getByText('Test post content')).toBeInTheDocument()
  })

  test('renders poll variant with options', () => {
    const pollPost = {
      ...mockPost,
      pollOptions: [
        { text: 'Option 1', votes: 10, percentage: 60 },
        { text: 'Option 2', votes: 7, percentage: 40 }
      ]
    }

    render(<CustomPostCard post={pollPost} variant="poll" />)
    
    expect(screen.getByText('Poll')).toBeInTheDocument()
    expect(screen.getByText('Option 1')).toBeInTheDocument()
    expect(screen.getByText('10 votes (60%)')).toBeInTheDocument()
  })

  test('handles poll voting', () => {
    const handlePollVote = jest.fn()
    const pollPost = {
      ...mockPost,
      pollOptions: [{ text: 'Option 1', votes: 5, percentage: 100 }]
    }

    render(
      <CustomPostCard 
        post={pollPost} 
        variant="poll"
        onPollVote={handlePollVote}
      />
    )
    
    fireEvent.click(screen.getByText('Option 1'))
    expect(handlePollVote).toHaveBeenCalledWith('1', 0)
  })
})
```

## Performance Considerations

### Optimizing Custom Components

```typescript
// OptimizedComponents.tsx
import { memo, useMemo, useCallback } from 'react'

// Memoized post card for better list performance
export const OptimizedPostCard = memo(function OptimizedPostCard({ post, onLike, onComment }) {
  const formattedDate = useMemo(() => {
    return formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })
  }, [post.createdAt])

  const handleLike = useCallback(() => {
    onLike(post.id)
  }, [post.id, onLike])

  const handleComment = useCallback(() => {
    onComment(post.id)
  }, [post.id, onComment])

  return (
    <PostCard 
      post={post}
      formattedDate={formattedDate}
      onLike={handleLike}
      onComment={handleComment}
    />
  )
})

// Virtual scrolling for large lists
export function VirtualizedPostList({ posts }) {
  const itemHeight = 200 // Approximate height of each post
  
  return (
    <FixedSizeList
      height={600}
      itemCount={posts.length}
      itemSize={itemHeight}
      itemData={posts}
    >
      {({ index, style, data }) => (
        <div style={style}>
          <OptimizedPostCard post={data[index]} />
        </div>
      )}
    </FixedSizeList>
  )
}
```

## Documentation

### Component Documentation Template

```typescript
/**
 * CustomPostCard - Enhanced post card with additional variants and functionality
 * 
 * @example
 * ```tsx
 * // Basic usage
 * <CustomPostCard post={post} />
 * 
 * // Featured post
 * <CustomPostCard post={post} variant="featured" />
 * 
 * // Poll post
 * <CustomPostCard 
 *   post={pollPost} 
 *   variant="poll" 
 *   onPollVote={handleVote}
 * />
 * ```
 * 
 * @param post - Post data object
 * @param variant - Visual variant: 'default' | 'featured' | 'announcement' | 'poll'
 * @param customActions - Additional action buttons
 * @param onPollVote - Callback for poll voting (required for poll variant)
 */
export interface CustomPostCardProps extends PostCardProps {
  variant?: 'default' | 'featured' | 'announcement' | 'poll'
  customActions?: React.ReactNode
  onPollVote?: (postId: string, optionIndex: number) => void
}
```

This customization guide provides the foundation for tailoring DGRE to your specific needs. Remember to maintain consistency in your customizations and test thoroughly across different devices and browsers.

For more advanced customizations or if you encounter issues, refer to the [Troubleshooting Guide](./Troubleshooting.md).