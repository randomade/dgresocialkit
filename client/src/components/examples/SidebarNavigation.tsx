import SidebarNavigation from '../SidebarNavigation';

export default function SidebarNavigationExample() {
  return (
    <div className="h-screen">
      <SidebarNavigation
        activeSection="home"
        notificationCount={5}
        messageCount={12}
        user={{
          name: 'Maya Rodriguez',
          username: 'mayarod',
          avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face'
        }}
        onSectionChange={(section) => console.log('Section changed to:', section)}
      />
    </div>
  );
}