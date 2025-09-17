import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  HomeIcon,
  MagnifyingGlassIcon,
  BellIcon,
  ChatBubbleOvalLeftEllipsisIcon,
  BookmarkIcon,
  UserIcon,
  Cog6ToothIcon,
  PlusIcon
} from '@heroicons/react/24/outline';

interface SidebarNavigationProps {
  activeSection?: string;
  onSectionChange?: (section: string) => void;
  notificationCount?: number;
  messageCount?: number;
  user?: {
    name: string;
    username: string;
    avatar?: string;
  };
}

export default function SidebarNavigation({ 
  activeSection = 'home',
  onSectionChange,
  notificationCount = 0,
  messageCount = 0,
  user = { name: 'User', username: 'user' }
}: SidebarNavigationProps) {
  const menuItems = [
    { id: 'home', label: 'Home', icon: HomeIcon },
    { id: 'explore', label: 'Explore', icon: MagnifyingGlassIcon },
    { id: 'notifications', label: 'Notifications', icon: BellIcon, badge: notificationCount },
    { id: 'messages', label: 'Messages', icon: ChatBubbleOvalLeftEllipsisIcon, badge: messageCount },
    { id: 'bookmarks', label: 'Bookmarks', icon: BookmarkIcon },
    { id: 'profile', label: 'Profile', icon: UserIcon },
    { id: 'settings', label: 'Settings', icon: Cog6ToothIcon },
  ];

  const handleItemClick = (itemId: string) => {
    console.log(`Navigate to ${itemId}`);
    onSectionChange?.(itemId);
  };

  const handleCreatePost = () => {
    console.log('Create post clicked');
  };

  return (
    <aside className="w-64 h-screen bg-sidebar border-r border-sidebar-border flex flex-col p-4">
      {/* Logo */}
      <div className="flex items-center space-x-2 mb-8">
        <div className="h-8 w-8 rounded-lg bg-sidebar-primary flex items-center justify-center">
          <span className="text-sidebar-primary-foreground font-bold text-sm">D</span>
        </div>
        <span className="font-bold text-xl text-sidebar-foreground">DGRE</span>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          
          return (
            <Button
              key={item.id}
              variant={isActive ? "default" : "ghost"}
              className="w-full justify-start h-12 hover-elevate relative"
              onClick={() => handleItemClick(item.id)}
              data-testid={`nav-${item.id}`}
            >
              <Icon className="h-5 w-5 mr-3" />
              <span className="font-medium">{item.label}</span>
              {item.badge && item.badge > 0 && (
                <Badge 
                  variant="destructive" 
                  className="ml-auto h-5 min-w-5 rounded-full p-0 text-xs flex items-center justify-center"
                  data-testid={`badge-${item.id}`}
                >
                  {item.badge > 9 ? '9+' : item.badge}
                </Badge>
              )}
            </Button>
          );
        })}
      </nav>

      {/* Create Post Button */}
      <Button 
        className="w-full mb-4 hover-elevate"
        onClick={handleCreatePost}
        data-testid="button-sidebar-create-post"
      >
        <PlusIcon className="h-5 w-5 mr-2" />
        Create Post
      </Button>

      {/* User Profile */}
      <div className="border-t border-sidebar-border pt-4">
        <div className="flex items-center space-x-3 p-2 rounded-lg hover-elevate cursor-pointer" data-testid="sidebar-user-profile">
          <Avatar className="h-10 w-10">
            <AvatarImage src={user.avatar} alt={user.name} />
            <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm truncate text-sidebar-foreground">{user.name}</p>
            <p className="text-xs text-muted-foreground truncate">@{user.username}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}