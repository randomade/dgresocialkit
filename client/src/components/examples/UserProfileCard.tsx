import UserProfileCard from '../UserProfileCard';

export default function UserProfileCardExample() {
  const sampleUser = {
    id: '1',
    name: 'Maya Rodriguez',
    username: 'mayarod',
    bio: 'UI/UX Designer passionate about creating beautiful, accessible digital experiences. Coffee enthusiast ☕ Always learning something new!',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=64&h=64&fit=crop&crop=face',
    coverImage: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=400&h=200&fit=crop',
    location: 'San Francisco, CA',
    website: 'https://mayarod.design',
    joinDate: 'March 2022',
    followers: 2847,
    following: 432,
    posts: 156,
    isFollowing: false,
    verified: true
  };

  return <UserProfileCard user={sampleUser} />;
}