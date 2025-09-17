import StoryCircles from '../StoryCircles';

export default function StoryCirclesExample() {
  const sampleStories = [
    {
      id: '1',
      user: {
        name: 'Alex Kim',
        username: 'alexk',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=56&h=56&fit=crop&crop=face'
      },
      hasViewed: false,
      isLive: true
    },
    {
      id: '2', 
      user: {
        name: 'Emma Watson',
        username: 'emmaw',
        avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b1e5?w=56&h=56&fit=crop&crop=face'
      },
      hasViewed: false,
      isLive: false
    },
    {
      id: '3',
      user: {
        name: 'David Chen',
        username: 'dchen',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=56&h=56&fit=crop&crop=face'
      },
      hasViewed: true,
      isLive: false
    },
    {
      id: '4',
      user: {
        name: 'Sophie',
        username: 'sophie',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=56&h=56&fit=crop&crop=face'
      },
      hasViewed: false,
      isLive: false
    },
    {
      id: '5',
      user: {
        name: 'Marcus Johnson',
        username: 'marcusj',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=56&h=56&fit=crop&crop=face'
      },
      hasViewed: true,
      isLive: false
    }
  ];

  return <StoryCircles stories={sampleStories} showAddStory={true} />;
}