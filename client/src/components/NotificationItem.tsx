import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  HeartIcon,
  ChatBubbleOvalLeftIcon,
  ShareIcon,
  UserPlusIcon,
  BellIcon
} from '@heroicons/react/24/outline';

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

export default function NotificationItem({ notification }: NotificationItemProps) {
  const handleClick = () => {
    console.log(`Clicked notification ${notification.id}`, notification);
  };

  const handleMarkAsRead = (e: React.MouseEvent) => {
    e.stopPropagation();
    console.log(`Mark notification ${notification.id} as read`);
  };

  const handleFollowBack = (e: React.MouseEvent) => {
    e.stopPropagation();
    console.log(`Follow back ${notification.user.username}`);
  };

  const getIcon = () => {
    const iconClass = "h-4 w-4";
    const iconColor = notification.type === 'like' ? 'text-red-500' : 
                     notification.type === 'comment' ? 'text-blue-500' :
                     notification.type === 'share' ? 'text-green-500' :
                     notification.type === 'follow' ? 'text-purple-500' :
                     'text-muted-foreground';

    switch (notification.type) {
      case 'like':
        return <HeartIcon className={`${iconClass} ${iconColor}`} />;
      case 'comment':
        return <ChatBubbleOvalLeftIcon className={`${iconClass} ${iconColor}`} />;
      case 'share':
        return <ShareIcon className={`${iconClass} ${iconColor}`} />;
      case 'follow':
        return <UserPlusIcon className={`${iconClass} ${iconColor}`} />;
      default:
        return <BellIcon className={`${iconClass} ${iconColor}`} />;
    }
  };

  return (
    <div 
      className={`
        flex items-start space-x-3 p-4 hover-elevate cursor-pointer border-b border-border/50
        ${!notification.isRead ? 'bg-primary/5' : ''}
      `}
      onClick={handleClick}
      data-testid={`notification-${notification.id}`}
    >
      {/* Icon indicator */}
      <div className="flex-shrink-0 mt-1">
        <div className="relative">
          {getIcon()}
          {!notification.isRead && (
            <div className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full" />
          )}
        </div>
      </div>

      {/* User avatar */}
      <Avatar className="h-8 w-8 flex-shrink-0">
        <AvatarImage src={notification.user.avatar} alt={notification.user.name} />
        <AvatarFallback className="text-xs">{notification.user.name.charAt(0).toUpperCase()}</AvatarFallback>
      </Avatar>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm leading-relaxed" data-testid={`text-notification-content-${notification.id}`}>
              <span className="font-semibold">{notification.user.name}</span>{' '}
              <span className={!notification.isRead ? 'font-medium' : 'text-muted-foreground'}>
                {notification.content}
              </span>
            </p>
            
            <div className="flex items-center space-x-2 mt-1">
              <span className="text-xs text-muted-foreground" data-testid={`text-timestamp-${notification.id}`}>
                {notification.timestamp}
              </span>
              {!notification.isRead && (
                <Badge variant="secondary" className="text-xs px-2 py-0">
                  New
                </Badge>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-1 ml-2">
            {notification.type === 'follow' && (
              <Button
                size="sm"
                variant="outline"
                onClick={handleFollowBack}
                className="hover-elevate"
                data-testid={`button-follow-back-${notification.id}`}
              >
                Follow Back
              </Button>
            )}
            
            {!notification.isRead && (
              <Button
                size="sm"
                variant="ghost"
                onClick={handleMarkAsRead}
                className="text-xs hover-elevate"
                data-testid={`button-mark-read-${notification.id}`}
              >
                Mark as read
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}