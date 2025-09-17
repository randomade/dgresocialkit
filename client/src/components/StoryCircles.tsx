import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { PlusIcon } from '@heroicons/react/24/outline';

interface Story {
  id: string;
  user: {
    name: string;
    username: string;
    avatar?: string;
  };
  hasViewed?: boolean;
  isLive?: boolean;
}

interface StoryCirclesProps {
  stories: Story[];
  showAddStory?: boolean;
}

export default function StoryCircles({ stories, showAddStory = true }: StoryCirclesProps) {
  const handleStoryClick = (story: Story) => {
    console.log(`View story from ${story.user.username}`);
  };

  const handleAddStory = () => {
    console.log('Add new story');
  };

  return (
    <div className="flex space-x-4 p-4 overflow-x-auto scrollbar-hide">
      {/* Add story button */}
      {showAddStory && (
        <div className="flex flex-col items-center space-y-1 flex-shrink-0">
          <Button
            variant="outline"
            size="icon"
            className="h-16 w-16 rounded-full border-dashed border-2 hover-elevate"
            onClick={handleAddStory}
            data-testid="button-add-story"
          >
            <PlusIcon className="h-6 w-6" />
          </Button>
          <span className="text-xs text-muted-foreground">Add Story</span>
        </div>
      )}

      {/* Story circles */}
      {stories.map((story) => (
        <div key={story.id} className="flex flex-col items-center space-y-1 flex-shrink-0">
          <button
            onClick={() => handleStoryClick(story)}
            className="relative focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-full"
            data-testid={`button-story-${story.id}`}
          >
            {/* Story ring */}
            <div className={`
              p-1 rounded-full 
              ${story.hasViewed 
                ? 'bg-gradient-to-tr from-gray-400 to-gray-300' 
                : 'bg-gradient-to-tr from-pink-500 via-red-500 to-yellow-500'
              }
              ${story.isLive ? 'animate-pulse' : ''}
            `}>
              <div className="p-0.5 bg-background rounded-full">
                <Avatar className="h-14 w-14">
                  <AvatarImage src={story.user.avatar} alt={story.user.name} />
                  <AvatarFallback className="text-sm">
                    {story.user.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>

            {/* Live indicator */}
            {story.isLive && (
              <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1">
                <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-medium">
                  LIVE
                </span>
              </div>
            )}
          </button>
          
          <span 
            className="text-xs text-center max-w-16 truncate"
            title={story.user.name}
            data-testid={`text-story-name-${story.id}`}
          >
            {story.user.name}
          </span>
        </div>
      ))}
    </div>
  );
}