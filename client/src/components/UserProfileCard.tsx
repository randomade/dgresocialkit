import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  UserPlusIcon,
  UserMinusIcon,
  ChatBubbleOvalLeftEllipsisIcon,
  MapPinIcon,
  LinkIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';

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

export default function UserProfileCard({ user }: UserProfileCardProps) {
  const [isFollowing, setIsFollowing] = useState(user.isFollowing || false);
  const [followersCount, setFollowersCount] = useState(user.followers);

  const handleFollow = () => {
    setIsFollowing(!isFollowing);
    setFollowersCount(isFollowing ? followersCount - 1 : followersCount + 1);
    console.log(`${isFollowing ? 'Unfollowed' : 'Followed'} user ${user.username}`);
  };

  const handleMessage = () => {
    console.log(`Start conversation with ${user.username}`);
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      {/* Cover image */}
      {user.coverImage && (
        <div className="h-32 bg-gradient-to-r from-primary/20 to-primary/10 relative">
          <img 
            src={user.coverImage} 
            alt="Cover" 
            className="w-full h-full object-cover"
            data-testid={`img-cover-${user.id}`}
          />
        </div>
      )}
      
      <CardContent className="p-4">
        <div className="flex items-start justify-between -mt-8 mb-4">
          <Avatar className="h-16 w-16 border-4 border-background">
            <AvatarImage src={user.avatar} alt={user.name} />
            <AvatarFallback className="text-lg">{user.name.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          
          <div className="flex space-x-2 mt-8">
            <Button 
              variant={isFollowing ? "outline" : "default"} 
              size="sm"
              onClick={handleFollow}
              className="hover-elevate"
              data-testid={`button-follow-${user.id}`}
            >
              {isFollowing ? (
                <>
                  <UserMinusIcon className="h-4 w-4 mr-1" />
                  Following
                </>
              ) : (
                <>
                  <UserPlusIcon className="h-4 w-4 mr-1" />
                  Follow
                </>
              )}
            </Button>
            
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleMessage}
              className="hover-elevate"
              data-testid={`button-message-${user.id}`}
            >
              <ChatBubbleOvalLeftEllipsisIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* User info */}
        <div className="mb-4">
          <div className="flex items-center space-x-2 mb-1">
            <h3 className="font-bold text-lg" data-testid={`text-name-${user.id}`}>{user.name}</h3>
            {user.verified && (
              <Badge variant="secondary" className="text-xs">
                ✓ Verified
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground text-sm mb-2" data-testid={`text-username-${user.id}`}>@{user.username}</p>
          
          {user.bio && (
            <p className="text-sm leading-relaxed mb-3" data-testid={`text-bio-${user.id}`}>{user.bio}</p>
          )}

          {/* Meta info */}
          <div className="flex flex-col space-y-2 text-xs text-muted-foreground">
            {user.location && (
              <div className="flex items-center space-x-1">
                <MapPinIcon className="h-3 w-3" />
                <span data-testid={`text-location-${user.id}`}>{user.location}</span>
              </div>
            )}
            
            {user.website && (
              <div className="flex items-center space-x-1">
                <LinkIcon className="h-3 w-3" />
                <a 
                  href={user.website} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                  data-testid={`link-website-${user.id}`}
                >
                  {user.website.replace('https://', '')}
                </a>
              </div>
            )}
            
            <div className="flex items-center space-x-1">
              <CalendarIcon className="h-3 w-3" />
              <span data-testid={`text-joindate-${user.id}`}>Joined {user.joinDate}</span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="flex justify-between text-center text-sm">
          <div className="hover-elevate rounded-md px-2 py-1 cursor-pointer" data-testid={`stats-posts-${user.id}`}>
            <div className="font-bold">{formatNumber(user.posts)}</div>
            <div className="text-muted-foreground text-xs">Posts</div>
          </div>
          
          <div className="hover-elevate rounded-md px-2 py-1 cursor-pointer" data-testid={`stats-followers-${user.id}`}>
            <div className="font-bold">{formatNumber(followersCount)}</div>
            <div className="text-muted-foreground text-xs">Followers</div>
          </div>
          
          <div className="hover-elevate rounded-md px-2 py-1 cursor-pointer" data-testid={`stats-following-${user.id}`}>
            <div className="font-bold">{formatNumber(user.following)}</div>
            <div className="text-muted-foreground text-xs">Following</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}