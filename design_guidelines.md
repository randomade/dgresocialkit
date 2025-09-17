# DGRE Social Media UI Library - Design Guidelines

## Design Approach
**Reference-Based Approach** - Drawing inspiration from modern social media platforms like Instagram, Twitter, and Discord to create familiar yet polished UI components that users expect from social platforms.

## Core Design Elements

### A. Color Palette
**Dark Mode Primary (Default)**
- Background: 15 5% 9% (deep charcoal)
- Surface: 210 10% 12% (dark slate)
- Card surfaces: 210 8% 15% (elevated dark)
- Primary accent: 217 91% 60% (vibrant blue)
- Text primary: 0 0% 95% (near white)
- Text secondary: 0 0% 65% (muted gray)
- Border: 215 15% 20% (subtle borders)

**Light Mode**
- Background: 0 0% 98% (clean white)
- Surface: 0 0% 100% (pure white)
- Card surfaces: 210 20% 96% (subtle gray)
- Primary accent: 217 91% 55% (slightly darker blue)
- Text primary: 210 15% 15% (near black)
- Text secondary: 210 10% 45% (muted dark)

### B. Typography
- **Primary Font**: Inter (Google Fonts) for UI text
- **Display Font**: Inter for headers (weights 500-700)
- **Body Text**: 14px-16px, weight 400-500
- **Headers**: 18px-32px, weight 600-700
- **Captions**: 12px-14px, weight 400

### C. Layout System
**Tailwind Spacing Units**: Consistent use of 2, 4, 6, 8, 12, 16 units
- Tight spacing: p-2, m-2 (8px)
- Standard spacing: p-4, m-4 (16px)
- Generous spacing: p-6, m-6 (24px)
- Section spacing: p-8, m-8 (32px)
- Large gaps: gap-12, gap-16 (48px-64px)

### D. Component Library Structure

**Navigation Components**
- Top navigation bar with user avatar, notifications, search
- Sidebar navigation with home, profile, messages, explore sections
- Mobile bottom tab navigation
- Dropdown menus with smooth animations

**Feed Components**
- Post cards with user info, content, engagement buttons
- Story circles with gradient borders
- Infinite scroll containers
- Like, comment, share interaction buttons

**Profile Components**
- Profile headers with cover photos and avatars
- Bio sections with follower counts
- Photo/video grids
- Edit profile modals

**Messaging Components**
- Chat list with unread indicators
- Message bubbles with timestamps
- Media sharing interfaces
- Online status indicators

**Form Components**
- Search bars with autocomplete
- Post creation modals
- Comment input fields
- Settings forms with toggles

**Data Display**
- User cards with follow/unfollow states
- Notification lists with timestamps
- Activity feeds
- Photo/video galleries with lightbox

### E. Visual Treatments
- **Rounded Corners**: Liberal use of rounded-lg to rounded-xl
- **Shadows**: Subtle drop shadows on cards and modals
- **Gradients**: Minimal use - primarily for story borders and accent elements
- **Hover States**: Subtle background color shifts and scale transforms
- **Focus States**: Clear outline indicators for accessibility

## Responsive Design
- **Mobile-first approach** with sm:, md:, lg: breakpoints
- **Collapsible sidebar** that becomes bottom navigation on mobile
- **Stack layouts** that adapt from horizontal to vertical
- **Touch-friendly sizing** with minimum 44px touch targets

## Special Considerations
- **Self-hosting Ready**: Clean, dependency-minimal code structure
- **Modular Architecture**: Each component folder contains HTML, CSS, and JS
- **Customizable Themes**: CSS custom properties for easy color scheme changes
- **Performance Optimized**: Minimal JavaScript, efficient CSS selectors
- **Accessibility First**: ARIA labels, keyboard navigation, screen reader support

## Images
No large hero images required. Focus on:
- **User avatars**: Circular, various sizes (24px, 32px, 48px, 64px)
- **Post media**: Responsive images/videos in feed cards
- **Profile covers**: Rectangular banners for profile headers
- **Icons**: Use Heroicons for consistent iconography throughout

The design should feel familiar to users of existing social platforms while maintaining its own polished, premium aesthetic suitable for private social networks.