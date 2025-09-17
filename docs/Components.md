# Component Documentation

This guide provides detailed documentation for each DGRE component, including props, usage examples, and customization options.

## Navigation Components

### NavigationHeader

The main header navigation component with search, notifications, and user menu.

#### Props

```typescript
interface NavigationHeaderProps {
  onMenuClick?: () => void;           // Mobile menu toggle handler
  notificationCount?: number;         // Number of unread notifications
  messageCount?: number;              // Number of unread messages
  user?: {
    name: string;
    username: string;
    avatar?: string;
  };
}
```

#### Basic Usage

```typescript
import NavigationHeader from '@/components/NavigationHeader'

<NavigationHeader
  onMenuClick={() => setMobileMenuOpen(!mobileMenuOpen)}
  notificationCount={5}
  messageCount={12}
  user={{
    name: 'John Doe',
    username: 'johndoe',
    avatar: 'https://example.com/avatar.jpg'
  }}
/>
```

#### Features

- **Search Bar**: Full-text search with autocomplete support
- **Notification Badges**: Visual indicators for new notifications and messages
- **User Menu**: Dropdown with profile access and settings
- **Mobile Responsive**: Hamburger menu for mobile devices
- **Theme Integration**: Automatically adapts to dark/light themes

#### Customization

```css
/* Custom search bar styling */
.navigation-search {
  @apply bg-muted/50 focus-within:bg-background;
}

/* Custom notification badge colors */
.notification-badge {
  @apply bg-destructive text-destructive-foreground;
}
```

---

### SidebarNavigation

Left sidebar navigation with menu items and user profile.

#### Props

```typescript
interface SidebarNavigationProps {
  activeSection?: string;             // Currently active menu item
  onSectionChange?: (section: string) => void;
  notificationCount?: number;
  messageCount?: number;
  user?: {
    name: string;
    username: string;
    avatar?: string;
  };
}
```

#### Basic Usage

```typescript
import SidebarNavigation from '@/components/SidebarNavigation'

<SidebarNavigation
  activeSection="home"
  onSectionChange={(section) => setActiveSection(section)}
  notificationCount={3}
  messageCount={7}
  user={currentUser}
/>
```

#### Menu Items

Default menu structure:
- **Home**: Main feed
- **Explore**: Discover new content
- **Notifications**: User notifications
- **Messages**: Direct messages
- **Bookmarks**: Saved posts
- **Profile**: User profile
- **Settings**: Account settings

#### Customization

```typescript
// Custom menu items
const customMenuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: ChartBarIcon },
  { id: 'analytics', label: 'Analytics', icon: PresentationChartLineIcon },
  // ... more items
]
```

---

## Content Components

### PostCard

Individual post component with engagement features.

#### Props

```typescript
interface PostCardProps {
  post: {
    id: string;
    author: {
      name: string;
      username: string;
      avatar?: string;
    };
    content: string;
    image?: string;
    timestamp: string;
    likes: number;
    comments: number;
    shares: number;
    isLiked?: boolean;
    isBookmarked?: boolean;
    tags?: string[];
  };
}
```

#### Basic Usage

```typescript
import PostCard from '@/components/PostCard'

<PostCard post={{
  id: '1',
  author: {
    name: 'Jane Smith',
    username: 'janesmith',
    avatar: 'https://example.com/jane.jpg'
  },
  content: 'Just shared some thoughts on the latest tech trends!',
  image: 'https://example.com/post-image.jpg',
  timestamp: '2 hours ago',
  likes: 24,
  comments: 8,
  shares: 3,
  tags: ['tech', 'innovation']
}} />
```

#### Features

- **Rich Content**: Text, images, and hashtag support
- **Engagement**: Like, comment, share, and bookmark functionality
- **User Actions**: Report, hide, and user-specific actions
- **Responsive Media**: Automatic image optimization and responsive display
- **Real-time Updates**: Live like/comment counts

#### Event Handlers

```typescript
// Handle post interactions
const handleLike = (postId: string) => {
  // Update like status via API
  updatePostLike(postId)
}

const handleComment = (postId: string) => {
  // Open comment modal or navigate to post detail
  openCommentModal(postId)
}
```

---

### CreatePostModal

Modal dialog for creating new posts with media upload.

#### Props

```typescript
interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: {
    name: string;
    username: string;
    avatar?: string;
  };
}
```

#### Basic Usage

```typescript
import CreatePostModal from '@/components/CreatePostModal'

const [isPostModalOpen, setIsPostModalOpen] = useState(false)

<CreatePostModal
  isOpen={isPostModalOpen}
  onClose={() => setIsPostModalOpen(false)}
  user={currentUser}
/>
```

#### Features

- **Rich Text Input**: Multi-line text with character counting
- **Media Upload**: Image and video upload with preview
- **Hashtag Support**: Automatic hashtag detection and suggestions
- **Location Tagging**: Add location to posts
- **Privacy Settings**: Control post visibility
- **Draft Saving**: Auto-save drafts as user types

---

## User Components

### UserProfileCard

Complete user profile display with follow functionality.

#### Props

```typescript
interface UserProfileCardProps {
  user: {
    id: string;
    name: string;
    username: string;
    bio?: string;
    avatar?: string;
    coverImage?: string;
    location?: string;
    website?: string;
    joinDate: string;
    followers: number;
    following: number;
    posts: number;
    isFollowing?: boolean;
    verified?: boolean;
  };
}
```

#### Basic Usage

```typescript
import UserProfileCard from '@/components/UserProfileCard'

<UserProfileCard user={{
  id: '123',
  name: 'Alex Johnson',
  username: 'alexj',
  bio: 'Software developer passionate about building great UX',
  avatar: 'https://example.com/alex.jpg',
  location: 'San Francisco, CA',
  followers: 1234,
  following: 567,
  posts: 89,
  verified: true
}} />
```

#### Features

- **Profile Display**: Avatar, cover image, bio, and metadata
- **Social Stats**: Follower/following/post counts
- **Action Buttons**: Follow/unfollow, message, more options
- **Verification Badge**: For verified accounts
- **Social Links**: Website and social media links

---

## Messaging Components

### MessageBubble

Individual chat message with reactions and metadata.

#### Props

```typescript
interface MessageBubbleProps {
  message: {
    id: string;
    content: string;
    timestamp: string;
    isOwn: boolean;
    sender: {
      name: string;
      username: string;
      avatar?: string;
    };
    reactions?: Array<{
      emoji: string;
      count: number;
      hasReacted: boolean;
    }>;
    isRead?: boolean;
    image?: string;
  };
}
```

#### Basic Usage

```typescript
import MessageBubble from '@/components/MessageBubble'

<MessageBubble message={{
  id: '1',
  content: 'Hey, how are you doing?',
  timestamp: '10:30 AM',
  isOwn: false,
  sender: {
    name: 'Sarah',
    username: 'sarah123',
    avatar: 'https://example.com/sarah.jpg'
  },
  reactions: [
    { emoji: '👍', count: 2, hasReacted: false },
    { emoji: '❤️', count: 1, hasReacted: true }
  ],
  isRead: true
}} />
```

#### Features

- **Message Direction**: Automatic styling for sent/received messages
- **Rich Content**: Text, images, and file attachments
- **Reactions**: Emoji reactions with counts
- **Read Receipts**: Message read status indicators
- **Timestamp Display**: Relative and absolute time formatting

---

## Notification Components

### NotificationItem

Individual notification with action buttons.

#### Props

```typescript
interface NotificationItemProps {
  notification: {
    id: string;
    type: 'like' | 'comment' | 'share' | 'follow' | 'mention' | 'system';
    user: {
      name: string;
      username: string;
      avatar?: string;
    };
    content: string;
    timestamp: string;
    isRead: boolean;
    postId?: string;
    actionData?: any;
  };
}
```

#### Basic Usage

```typescript
import NotificationItem from '@/components/NotificationItem'

<NotificationItem notification={{
  id: '1',
  type: 'like',
  user: {
    name: 'Mike Wilson',
    username: 'mikew',
    avatar: 'https://example.com/mike.jpg'
  },
  content: 'liked your post about React development',
  timestamp: '5 minutes ago',
  isRead: false,
  postId: 'post-123'
}} />
```

#### Notification Types

- **like**: Post likes
- **comment**: New comments
- **share**: Post shares
- **follow**: New followers
- **mention**: Username mentions
- **system**: System notifications

---

## Story Components

### StoryCircles

Horizontal scrolling story/status circles.

#### Props

```typescript
interface StoryCirclesProps {
  stories: Array<{
    id: string;
    user: {
      name: string;
      username: string;
      avatar?: string;
    };
    hasViewed?: boolean;
    isLive?: boolean;
  }>;
  showAddStory?: boolean;
}
```

#### Basic Usage

```typescript
import StoryCircles from '@/components/StoryCircles'

<StoryCircles 
  stories={userStories}
  showAddStory={true}
/>
```

#### Features

- **Visual Indicators**: Gradient rings for unviewed stories
- **Live Status**: Special styling for live stories
- **Add Story**: Button to create new stories
- **Horizontal Scroll**: Touch-friendly scrolling on mobile

---

## Utility Components

### ThemeToggle

Dark/light mode toggle button.

#### Basic Usage

```typescript
import ThemeToggle from '@/components/ThemeToggle'

<ThemeToggle />
```

#### Features

- **Automatic Persistence**: Theme preference saved to localStorage
- **System Preference**: Respects user's system dark mode setting
- **Smooth Transitions**: Animated theme switching
- **Icon Updates**: Dynamic sun/moon icon based on current theme

---

## Styling Guidelines

### CSS Custom Properties

DGRE uses CSS custom properties for consistent theming:

```css
:root {
  --primary: 221.2 83.2% 53.3%;
  --secondary: 210 40% 96%;
  --accent: 210 40% 96%;
  --destructive: 0 84.2% 60.2%;
  --muted: 210 40% 96%;
}
```

### Component Variants

Many components support variant props:

```typescript
// Button variants
<Button variant="default">Primary Action</Button>
<Button variant="secondary">Secondary Action</Button>
<Button variant="outline">Outline Button</Button>
<Button variant="ghost">Ghost Button</Button>

// Size variants
<Button size="sm">Small</Button>
<Button size="default">Default</Button>
<Button size="lg">Large</Button>
```

### Responsive Design

All components use Tailwind's responsive prefixes:

```typescript
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
```

## Best Practices

1. **Data Management**: Use consistent data structures across components
2. **Error Handling**: Implement loading and error states
3. **Accessibility**: Ensure proper ARIA labels and keyboard navigation
4. **Performance**: Implement virtualization for long lists
5. **Testing**: Add data-testid attributes for reliable testing

## Next Steps

- **[Backend Integration](./Backend.md)** - Connect components to your API
- **[Customization Guide](./Customization.md)** - Customize themes and styling
- **[Troubleshooting](./Troubleshooting.md)** - Common issues and solutions