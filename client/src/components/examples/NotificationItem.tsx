import NotificationItem from '../NotificationItem';

export default function NotificationItemExample() {
  const sampleNotifications = [
    {
      id: '1',
      type: 'like' as const,
      user: {
        name: 'Sarah Chen',
        username: 'sarahc',
        avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b1e5?w=32&h=32&fit=crop&crop=face'
      },
      content: 'liked your post about the new design system',
      timestamp: '5 minutes ago',
      isRead: false,
      postId: '123'
    },
    {
      id: '2',
      type: 'comment' as const,
      user: {
        name: 'Alex Johnson',
        username: 'alexj',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face'
      },
      content: 'commented on your post: "This looks amazing! Great work 👏"',
      timestamp: '1 hour ago',
      isRead: false,
      postId: '123'
    },
    {
      id: '3',
      type: 'follow' as const,
      user: {
        name: 'Emma Watson',
        username: 'emmaw',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=32&h=32&fit=crop&crop=face'
      },
      content: 'started following you',
      timestamp: '3 hours ago',
      isRead: true
    },
    {
      id: '4',
      type: 'mention' as const,
      user: {
        name: 'David Chen',
        username: 'dchen',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32&h=32&fit=crop&crop=face'
      },
      content: 'mentioned you in a comment',
      timestamp: '1 day ago',
      isRead: true
    }
  ];

  return (
    <div className="max-w-md mx-auto bg-background border rounded-lg">
      {sampleNotifications.map((notification) => (
        <NotificationItem 
          key={notification.id} 
          notification={notification} 
        />
      ))}
    </div>
  );
}