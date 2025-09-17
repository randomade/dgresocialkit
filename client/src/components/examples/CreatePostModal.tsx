import { useState } from 'react';
import { Button } from '@/components/ui/button';
import CreatePostModal from '../CreatePostModal';

export default function CreatePostModalExample() {
  const [isOpen, setIsOpen] = useState(false);

  const sampleUser = {
    name: 'Maya Rodriguez',
    username: 'mayarod',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face'
  };

  return (
    <div className="p-4">
      <Button onClick={() => setIsOpen(true)} data-testid="button-open-modal">
        Open Create Post Modal
      </Button>
      
      <CreatePostModal 
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        user={sampleUser}
      />
    </div>
  );
}