import PostCard from '../PostCard';

export default function PostCardExample() {
  const samplePost = {
    id: '1',
    author: {
      name: 'Sarah Chen',
      username: 'sarahc',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b1e5?w=40&h=40&fit=crop&crop=face'
    },
    content: 'Just finished building an amazing new feature for our app! The user feedback has been incredible. Sometimes the best solutions come from listening to your community 🚀',
    image: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=500&h=300&fit=crop',
    timestamp: '2h',
    likes: 24,
    comments: 8,
    shares: 3,
    isLiked: false,
    isBookmarked: true,
    tags: ['development', 'userexperience', 'community']
  };

  return <PostCard post={samplePost} />;
}