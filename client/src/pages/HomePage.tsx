import { useState } from 'react';
import NavigationHeader from '@/components/NavigationHeader';
import SidebarNavigation from '@/components/SidebarNavigation';
import StoryCircles from '@/components/StoryCircles';
import PostCard from '@/components/PostCard';
import UserProfileCard from '@/components/UserProfileCard';
import MessageBubble from '@/components/MessageBubble';
import CreatePostModal from '@/components/CreatePostModal';
import NotificationItem from '@/components/NotificationItem';
import ThemeToggle from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function HomePage() {
  const [activeSection, setActiveSection] = useState('home');
  const [createPostOpen, setCreatePostOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Sample data - todo: remove mock functionality
  const currentUser = {
    name: 'Maya Rodriguez',
    username: 'mayarod',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face'
  };

  const sampleStories = [
    {
      id: '1',
      user: { name: 'Alex Kim', username: 'alexk', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=56&h=56&fit=crop&crop=face' },
      hasViewed: false,
      isLive: true
    },
    {
      id: '2', 
      user: { name: 'Emma Watson', username: 'emmaw', avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b1e5?w=56&h=56&fit=crop&crop=face' },
      hasViewed: false,
      isLive: false
    },
    {
      id: '3',
      user: { name: 'David Chen', username: 'dchen', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=56&h=56&fit=crop&crop=face' },
      hasViewed: true,
      isLive: false
    }
  ];

  const samplePosts = [
    {
      id: '1',
      author: { name: 'Sarah Chen', username: 'sarahc', avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b1e5?w=40&h=40&fit=crop&crop=face' },
      content: 'Just finished building an amazing new feature for our app! The user feedback has been incredible. Sometimes the best solutions come from listening to your community 🚀',
      image: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=500&h=300&fit=crop',
      timestamp: '2h',
      likes: 24,
      comments: 8,
      shares: 3,
      isLiked: false,
      isBookmarked: true,
      tags: ['development', 'userexperience', 'community']
    },
    {
      id: '2',
      author: { name: 'Alex Johnson', username: 'alexj', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face' },
      content: 'Beautiful sunset from my office window today. Sometimes we need to pause and appreciate the simple moments in life ✨',
      image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&h=300&fit=crop',
      timestamp: '4h',
      likes: 67,
      comments: 12,
      shares: 8,
      isLiked: true,
      isBookmarked: false,
      tags: ['photography', 'sunset', 'mindfulness']
    }
  ];

  const sampleUser = {
    id: '1',
    name: 'Maya Rodriguez',
    username: 'mayarod',
    bio: 'UI/UX Designer passionate about creating beautiful, accessible digital experiences. Coffee enthusiast ☕ Always learning something new!',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=64&h=64&fit=crop&crop=face',
    coverImage: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=400&h=200&fit=crop',
    location: 'San Francisco, CA',
    website: 'https://mayarod.design',
    joinDate: 'March 2022',
    followers: 2847,
    following: 432,
    posts: 156,
    isFollowing: false,
    verified: true
  };

  const sampleMessages = [
    {
      id: '1',
      content: "Hey! How's the project coming along?",
      timestamp: '10:32 AM',
      isOwn: false,
      sender: { name: 'Alex Johnson', username: 'alexj', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face' },
      isRead: true
    },
    {
      id: '2', 
      content: "Great! Just finished the UI components. Want to see a preview?",
      timestamp: '10:34 AM',
      isOwn: true,
      sender: { name: 'You', username: 'you' },
      isRead: true
    }
  ];

  const sampleNotifications = [
    {
      id: '1',
      type: 'like' as const,
      user: { name: 'Sarah Chen', username: 'sarahc', avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b1e5?w=32&h=32&fit=crop&crop=face' },
      content: 'liked your post about the new design system',
      timestamp: '5 minutes ago',
      isRead: false,
      postId: '123'
    },
    {
      id: '2',
      type: 'follow' as const,
      user: { name: 'Emma Watson', username: 'emmaw', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=32&h=32&fit=crop&crop=face' },
      content: 'started following you',
      timestamp: '3 hours ago',
      isRead: true
    }
  ];

  const renderContent = () => {
    switch (activeSection) {
      case 'home':
        return (
          <div className="space-y-6">
            <StoryCircles stories={sampleStories} />
            <div className="space-y-4">
              {samplePosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        );
      case 'profile':
        return (
          <div className="flex justify-center">
            <UserProfileCard user={sampleUser} />
          </div>
        );
      case 'messages':
        return (
          <Card className="max-w-lg mx-auto">
            <CardHeader>
              <CardTitle>Messages</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sampleMessages.map((message) => (
                  <MessageBubble key={message.id} message={message} />
                ))}
              </div>
            </CardContent>
          </Card>
        );
      case 'notifications':
        return (
          <Card className="max-w-md mx-auto">
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {sampleNotifications.map((notification) => (
                <NotificationItem key={notification.id} notification={notification} />
              ))}
            </CardContent>
          </Card>
        );
      default:
        return (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold mb-4">DGRE UI Library</h2>
            <p className="text-muted-foreground mb-8">Premium social media components showcase</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {['home', 'profile', 'messages', 'notifications'].map((section) => (
                <Card key={section} className="hover-elevate cursor-pointer" onClick={() => setActiveSection(section)}>
                  <CardContent className="p-6 text-center">
                    <h3 className="font-semibold capitalize">{section}</h3>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Desktop Sidebar */}
      <div className={`hidden md:block ${isMobileMenuOpen ? 'block' : ''}`}>
        <SidebarNavigation
          activeSection={activeSection}
          onSectionChange={setActiveSection}
          notificationCount={3}
          messageCount={7}
          user={currentUser}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <NavigationHeader
          onMenuClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          notificationCount={3}
          messageCount={7}
          user={currentUser}
        />

        {/* Content Area */}
        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-2xl mx-auto">
            {renderContent()}
          </div>
        </main>

        {/* Theme Toggle - Fixed Bottom Right */}
        <div className="fixed bottom-6 right-6 z-50">
          <div className="bg-background/80 backdrop-blur-sm border rounded-full p-1 shadow-lg">
            <ThemeToggle />
          </div>
        </div>

        {/* Floating Action Button - Create Post */}
        <div className="fixed bottom-20 right-6 z-40 md:hidden">
          <Button
            size="icon"
            className="h-14 w-14 rounded-full shadow-lg hover-elevate"
            onClick={() => setCreatePostOpen(true)}
            data-testid="button-floating-create-post"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </Button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-background/80 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="absolute left-0 top-0 h-full" onClick={(e) => e.stopPropagation()}>
            <SidebarNavigation
              activeSection={activeSection}
              onSectionChange={(section) => {
                setActiveSection(section);
                setIsMobileMenuOpen(false);
              }}
              notificationCount={3}
              messageCount={7}
              user={currentUser}
            />
          </div>
        </div>
      )}

      {/* Create Post Modal */}
      <CreatePostModal
        isOpen={createPostOpen}
        onClose={() => setCreatePostOpen(false)}
        user={currentUser}
      />

      {/* Component Showcase Badge */}
      <div className="fixed top-20 right-6 z-30">
        <Badge variant="secondary" className="text-xs">
          DGRE Showcase
        </Badge>
      </div>
    </div>
  );
}