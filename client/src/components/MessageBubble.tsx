import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { HeartIcon, EllipsisHorizontalIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid';
import { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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

export default function MessageBubble({ message }: MessageBubbleProps) {
  const [reactions, setReactions] = useState(message.reactions || []);

  const handleReaction = (emoji: string) => {
    const existingReaction = reactions.find(r => r.emoji === emoji);
    if (existingReaction) {
      if (existingReaction.hasReacted) {
        // Remove reaction
        setReactions(reactions.map(r => 
          r.emoji === emoji 
            ? { ...r, count: r.count - 1, hasReacted: false }
            : r
        ).filter(r => r.count > 0));
      } else {
        // Add reaction
        setReactions(reactions.map(r => 
          r.emoji === emoji 
            ? { ...r, count: r.count + 1, hasReacted: true }
            : r
        ));
      }
    } else {
      // New reaction
      setReactions([...reactions, { emoji, count: 1, hasReacted: true }]);
    }
    console.log(`Reacted with ${emoji} to message ${message.id}`);
  };

  const handleDelete = () => {
    console.log(`Delete message ${message.id}`);
  };

  const handleEdit = () => {
    console.log(`Edit message ${message.id}`);
  };

  const handleReply = () => {
    console.log(`Reply to message ${message.id}`);
  };

  return (
    <div className={`flex items-start space-x-3 mb-4 group ${message.isOwn ? 'flex-row-reverse space-x-reverse' : ''}`}>
      {!message.isOwn && (
        <Avatar className="h-8 w-8 mt-1">
          <AvatarImage src={message.sender.avatar} alt={message.sender.name} />
          <AvatarFallback className="text-xs">{message.sender.name.charAt(0).toUpperCase()}</AvatarFallback>
        </Avatar>
      )}

      <div className={`flex flex-col max-w-xs lg:max-w-md ${message.isOwn ? 'items-end' : 'items-start'}`}>
        {!message.isOwn && (
          <span className="text-xs text-muted-foreground mb-1" data-testid={`text-sender-${message.id}`}>
            {message.sender.name}
          </span>
        )}

        <div className="relative group">
          <div 
            className={`
              px-4 py-2 rounded-2xl text-sm
              ${message.isOwn 
                ? 'bg-primary text-primary-foreground rounded-br-md' 
                : 'bg-card border rounded-bl-md'
              }
            `}
            data-testid={`bubble-${message.id}`}
          >
            {message.image && (
              <div className="mb-2 rounded-lg overflow-hidden">
                <img 
                  src={message.image} 
                  alt="Shared image" 
                  className="max-w-48 rounded-lg"
                  data-testid={`img-message-${message.id}`}
                />
              </div>
            )}
            
            <p className="break-words" data-testid={`text-content-${message.id}`}>{message.content}</p>
          </div>

          {/* Message actions */}
          <div className={`
            opacity-0 group-hover:opacity-100 transition-opacity absolute top-0 
            ${message.isOwn ? 'right-full mr-2' : 'left-full ml-2'} 
            flex items-center space-x-1
          `}>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 hover-elevate"
              onClick={() => handleReaction('❤️')}
              data-testid={`button-react-${message.id}`}
            >
              <HeartIcon className="h-3 w-3" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 hover-elevate"
                  data-testid={`button-message-menu-${message.id}`}
                >
                  <EllipsisHorizontalIcon className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleReply} data-testid={`menu-reply-${message.id}`}>
                  Reply
                </DropdownMenuItem>
                {message.isOwn && (
                  <>
                    <DropdownMenuItem onClick={handleEdit} data-testid={`menu-edit-${message.id}`}>
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleDelete} className="text-destructive" data-testid={`menu-delete-${message.id}`}>
                      Delete
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Reactions */}
        {reactions.length > 0 && (
          <div className="flex space-x-1 mt-1">
            {reactions.map((reaction) => (
              <button
                key={reaction.emoji}
                onClick={() => handleReaction(reaction.emoji)}
                className={`
                  text-xs px-2 py-1 rounded-full border hover-elevate
                  ${reaction.hasReacted ? 'bg-primary/10 border-primary' : 'bg-background border-border'}
                `}
                data-testid={`button-reaction-${message.id}-${reaction.emoji}`}
              >
                {reaction.emoji} {reaction.count}
              </button>
            ))}
          </div>
        )}

        <span className={`text-xs text-muted-foreground mt-1 ${message.isOwn ? 'text-right' : 'text-left'}`} data-testid={`text-timestamp-${message.id}`}>
          {message.timestamp}
          {message.isOwn && message.isRead && (
            <span className="ml-1 text-primary">✓</span>
          )}
        </span>
      </div>
    </div>
  );
}