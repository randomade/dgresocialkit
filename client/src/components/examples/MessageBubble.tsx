import MessageBubble from '../MessageBubble';

export default function MessageBubbleExample() {
  return (
    <div className="p-4 max-w-lg mx-auto space-y-4">
      <MessageBubble 
        message={{
          id: '1',
          content: "Hey! How's the project coming along?",
          timestamp: '10:32 AM',
          isOwn: false,
          sender: {
            name: 'Alex Johnson',
            username: 'alexj',
            avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face'
          },
          isRead: true
        }}
      />
      
      <MessageBubble 
        message={{
          id: '2', 
          content: "Great! Just finished the UI components. Want to see a preview?",
          timestamp: '10:34 AM',
          isOwn: true,
          sender: {
            name: 'You',
            username: 'you'
          },
          isRead: true
        }}
      />

      <MessageBubble 
        message={{
          id: '3',
          content: "Check out this design I'm working on!",
          image: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=200&h=150&fit=crop',
          timestamp: '10:35 AM',
          isOwn: true,
          sender: {
            name: 'You',
            username: 'you'
          },
          isRead: false
        }}
      />

      <MessageBubble 
        message={{
          id: '4',
          content: "Wow, that looks amazing! 🔥",
          timestamp: '10:36 AM',
          isOwn: false,
          sender: {
            name: 'Alex Johnson',
            username: 'alexj',
            avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face'
          },
          reactions: [
            { emoji: '❤️', count: 1, hasReacted: true },
            { emoji: '🔥', count: 2, hasReacted: false }
          ],
          isRead: true
        }}
      />
    </div>
  );
}