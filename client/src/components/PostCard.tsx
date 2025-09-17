import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  HeartIcon as HeartOutline,
  ChatBubbleOvalLeftIcon,
  ShareIcon,
  BookmarkIcon,
  EllipsisHorizontalIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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

export default function PostCard({ post }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [isBookmarked, setIsBookmarked] = useState(post.isBookmarked || false);
  const [likesCount, setLikesCount] = useState(post.likes);

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikesCount(isLiked ? likesCount - 1 : likesCount + 1);
    console.log(`Post ${post.id} ${isLiked ? 'unliked' : 'liked'}`);
  };

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    console.log(`Post ${post.id} ${isBookmarked ? 'unbookmarked' : 'bookmarked'}`);
  };

  const handleComment = () => {
    console.log(`Comment on post ${post.id}`);
  };

  const handleShare = () => {
    console.log(`Share post ${post.id}`);
  };

  return (
    <Card className="w-full max-w-lg mx-auto">
      <div className="p-4">
        {/* Post header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={post.author.avatar} alt={post.author.name} />
              <AvatarFallback>{post.author.name.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-sm">{post.author.name}</p>
              <p className="text-xs text-muted-foreground">@{post.author.username} • {post.timestamp}</p>
            </div>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-post-menu-${post.id}`}>
                <EllipsisHorizontalIcon className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem data-testid={`menu-report-${post.id}`}>Report post</DropdownMenuItem>
              <DropdownMenuItem data-testid={`menu-hide-${post.id}`}>Hide post</DropdownMenuItem>
              <DropdownMenuItem data-testid={`menu-unfollow-${post.id}`}>Unfollow @{post.author.username}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Post content */}
        <div className="mb-3">
          <p className="text-sm leading-relaxed mb-2" data-testid={`text-post-content-${post.id}`}>{post.content}</p>
          
          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {post.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs" data-testid={`tag-${tag}`}>
                  #{tag}
                </Badge>
              ))}
            </div>
          )}

          {/* Post image */}
          {post.image && (
            <div className="rounded-lg overflow-hidden bg-muted">
              <img 
                src={post.image} 
                alt="Post content" 
                className="w-full h-64 object-cover"
                data-testid={`img-post-${post.id}`}
              />
            </div>
          )}
        </div>

        {/* Post actions */}
        <div className="flex items-center justify-between pt-2 border-t">
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLike}
              className={`hover-elevate ${isLiked ? 'text-red-500' : ''}`}
              data-testid={`button-like-${post.id}`}
            >
              {isLiked ? (
                <HeartSolid className="h-4 w-4 mr-1" />
              ) : (
                <HeartOutline className="h-4 w-4 mr-1" />
              )}
              <span className="text-xs">{likesCount}</span>
            </Button>
            
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleComment}
              className="hover-elevate"
              data-testid={`button-comment-${post.id}`}
            >
              <ChatBubbleOvalLeftIcon className="h-4 w-4 mr-1" />
              <span className="text-xs">{post.comments}</span>
            </Button>
            
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleShare}
              className="hover-elevate"
              data-testid={`button-share-${post.id}`}
            >
              <ShareIcon className="h-4 w-4 mr-1" />
              <span className="text-xs">{post.shares}</span>
            </Button>
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBookmark}
            className={`h-8 w-8 hover-elevate ${isBookmarked ? 'text-primary' : ''}`}
            data-testid={`button-bookmark-${post.id}`}
          >
            <BookmarkIcon className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </Button>
        </div>
      </div>
    </Card>
  );
}