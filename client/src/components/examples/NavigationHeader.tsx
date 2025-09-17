import NavigationHeader from '../NavigationHeader';

export default function NavigationHeaderExample() {
  return (
    <NavigationHeader
      notificationCount={3}
      messageCount={7}
      user={{
        name: 'Alex Johnson',
        username: 'alexj',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face'
      }}
      onMenuClick={() => console.log('Mobile menu clicked')}
    />
  );
}