# Backend Integration Guide

This guide covers how to connect your DGRE frontend components to various backend technologies and APIs. We'll cover REST APIs, GraphQL, real-time features, and authentication patterns.

## Architecture Overview

DGRE components are designed to work with any backend architecture. The key integration points are:

- **Authentication**: User login, registration, session management
- **Posts**: CRUD operations for social media posts
- **Users**: Profile management and user relationships
- **Messages**: Real-time messaging and conversations
- **Notifications**: Push notifications and real-time updates
- **Media**: File upload and media management

## Backend Technology Options

### Node.js with Express

**Recommended for**: TypeScript consistency, rapid development

#### Basic Setup

```typescript
// server.ts
import express from 'express'
import cors from 'cors'
import { createServer } from 'http'
import { Server } from 'socket.io'

const app = express()
const server = createServer(app)
const io = new Server(server, {
  cors: { origin: "http://localhost:3000" }
})

app.use(cors())
app.use(express.json())

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/posts', postRoutes)
app.use('/api/users', userRoutes)
app.use('/api/messages', messageRoutes)

server.listen(5000, () => {
  console.log('Server running on port 5000')
})
```

#### API Routes Example

```typescript
// routes/posts.ts
import { Router } from 'express'
import { Post } from '../models/Post'
import { authenticateToken } from '../middleware/auth'

const router = Router()

// Get feed posts
router.get('/feed', authenticateToken, async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('author', 'name username avatar')
      .sort({ createdAt: -1 })
      .limit(20)
    
    res.json(posts)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch posts' })
  }
})

// Create new post
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { content, image, tags } = req.body
    const post = new Post({
      author: req.user.id,
      content,
      image,
      tags,
      createdAt: new Date()
    })
    
    await post.save()
    await post.populate('author', 'name username avatar')
    
    res.status(201).json(post)
  } catch (error) {
    res.status(400).json({ error: 'Failed to create post' })
  }
})

// Like/unlike post
router.post('/:id/like', authenticateToken, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
    const userId = req.user.id
    
    const hasLiked = post.likes.includes(userId)
    
    if (hasLiked) {
      post.likes.pull(userId)
    } else {
      post.likes.push(userId)
    }
    
    await post.save()
    res.json({ liked: !hasLiked, likeCount: post.likes.length })
  } catch (error) {
    res.status(400).json({ error: 'Failed to update like' })
  }
})

export default router
```

### Python with FastAPI

**Recommended for**: ML integration, data processing, Python ecosystem

#### Basic Setup

```python
# main.py
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from . import models, schemas, crud
from .database import SessionLocal, engine

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/api/posts/feed")
async def get_feed(
    skip: int = 0, 
    limit: int = 20, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    posts = crud.get_feed_posts(db, user_id=current_user.id, skip=skip, limit=limit)
    return posts

@app.post("/api/posts/", response_model=schemas.Post)
async def create_post(
    post: schemas.PostCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    return crud.create_post(db=db, post=post, user_id=current_user.id)
```

#### Database Models

```python
# models.py
from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey, Table
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship

Base = declarative_base()

# Association table for post likes
post_likes = Table(
    'post_likes',
    Base.metadata,
    Column('user_id', Integer, ForeignKey('users.id')),
    Column('post_id', Integer, ForeignKey('posts.id'))
)

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    name = Column(String)
    bio = Column(String)
    avatar = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    posts = relationship("Post", back_populates="author")
    liked_posts = relationship("Post", secondary=post_likes, back_populates="liked_by")

class Post(Base):
    __tablename__ = "posts"
    
    id = Column(Integer, primary_key=True, index=True)
    content = Column(String)
    image_url = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    author_id = Column(Integer, ForeignKey("users.id"))
    
    author = relationship("User", back_populates="posts")
    liked_by = relationship("User", secondary=post_likes, back_populates="liked_posts")
```

### PHP with Laravel

**Recommended for**: Traditional web apps, WordPress integration

#### API Routes

```php
// routes/api.php
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/posts/feed', [PostController::class, 'getFeed']);
    Route::post('/posts', [PostController::class, 'store']);
    Route::post('/posts/{post}/like', [PostController::class, 'toggleLike']);
    Route::get('/users/{user}', [UserController::class, 'show']);
});
```

#### Controller Example

```php
// app/Http/Controllers/PostController.php
class PostController extends Controller
{
    public function getFeed(Request $request)
    {
        $posts = Post::with(['author:id,name,username,avatar', 'likes'])
            ->latest()
            ->paginate(20);
            
        return PostResource::collection($posts);
    }
    
    public function store(Request $request)
    {
        $validated = $request->validate([
            'content' => 'required|string|max:2000',
            'image' => 'nullable|image|max:10240',
            'tags' => 'nullable|array'
        ]);
        
        $post = auth()->user()->posts()->create($validated);
        
        return new PostResource($post->load('author'));
    }
    
    public function toggleLike(Post $post)
    {
        $user = auth()->user();
        
        if ($post->likes()->where('user_id', $user->id)->exists()) {
            $post->likes()->detach($user->id);
            $liked = false;
        } else {
            $post->likes()->attach($user->id);
            $liked = true;
        }
        
        return response()->json([
            'liked' => $liked,
            'like_count' => $post->likes()->count()
        ]);
    }
}
```

## Frontend API Integration

### React Query Setup

```typescript
// lib/api.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

const API_BASE = 'http://localhost:5000/api'

// API client setup
const api = {
  async get(endpoint: string) {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    if (!response.ok) throw new Error('API request failed')
    return response.json()
  },
  
  async post(endpoint: string, data: any) {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(data)
    })
    if (!response.ok) throw new Error('API request failed')
    return response.json()
  }
}

// Custom hooks
export function usePosts() {
  return useQuery({
    queryKey: ['posts'],
    queryFn: () => api.get('/posts/feed')
  })
}

export function useCreatePost() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (postData: any) => api.post('/posts', postData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] })
    }
  })
}

export function useLikePost() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (postId: string) => api.post(`/posts/${postId}/like`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] })
    }
  })
}
```

### Component Integration

```typescript
// components/PostFeed.tsx
import { usePosts, useLikePost } from '@/lib/api'
import PostCard from './PostCard'

export default function PostFeed() {
  const { data: posts, isLoading, error } = usePosts()
  const likePost = useLikePost()
  
  if (isLoading) return <div>Loading posts...</div>
  if (error) return <div>Error loading posts</div>
  
  const handleLike = (postId: string) => {
    likePost.mutate(postId)
  }
  
  return (
    <div className="space-y-4">
      {posts?.map((post: any) => (
        <PostCard 
          key={post.id}
          post={post}
          onLike={() => handleLike(post.id)}
        />
      ))}
    </div>
  )
}
```

## Real-time Features

### WebSocket Integration

#### Server Setup (Node.js)

```typescript
// websocket.ts
import { Server } from 'socket.io'

export function setupWebSocket(server: any) {
  const io = new Server(server)
  
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id)
    
    // Join user-specific room
    socket.on('join', (userId) => {
      socket.join(`user_${userId}`)
    })
    
    // Handle new messages
    socket.on('send_message', async (data) => {
      const { recipientId, content, senderId } = data
      
      // Save message to database
      const message = await saveMessage(senderId, recipientId, content)
      
      // Send to recipient
      io.to(`user_${recipientId}`).emit('new_message', {
        id: message.id,
        content,
        senderId,
        timestamp: message.createdAt
      })
    })
    
    // Handle typing indicators
    socket.on('typing', (data) => {
      socket.to(`user_${data.recipientId}`).emit('user_typing', {
        userId: data.userId,
        isTyping: data.isTyping
      })
    })
  })
  
  return io
}
```

#### Frontend WebSocket Hook

```typescript
// hooks/useWebSocket.ts
import { useEffect, useRef } from 'react'
import { io, Socket } from 'socket.io-client'

export function useWebSocket(userId: string) {
  const socket = useRef<Socket>()
  
  useEffect(() => {
    socket.current = io('http://localhost:5000')
    
    socket.current.emit('join', userId)
    
    socket.current.on('new_message', (message) => {
      // Handle incoming message
      console.log('New message:', message)
    })
    
    socket.current.on('user_typing', (data) => {
      // Handle typing indicator
      console.log('User typing:', data)
    })
    
    return () => {
      socket.current?.disconnect()
    }
  }, [userId])
  
  const sendMessage = (recipientId: string, content: string) => {
    socket.current?.emit('send_message', {
      recipientId,
      content,
      senderId: userId
    })
  }
  
  const sendTyping = (recipientId: string, isTyping: boolean) => {
    socket.current?.emit('typing', {
      recipientId,
      userId,
      isTyping
    })
  }
  
  return { sendMessage, sendTyping }
}
```

## Authentication

### JWT Authentication

#### Backend Middleware

```typescript
// middleware/auth.ts
import jwt from 'jsonwebtoken'
import { User } from '../models/User'

export async function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]
  
  if (!token) {
    return res.status(401).json({ error: 'Access token required' })
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any
    const user = await User.findById(decoded.userId)
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid token' })
    }
    
    req.user = user
    next()
  } catch (error) {
    return res.status(403).json({ error: 'Invalid or expired token' })
  }
}
```

#### Frontend Auth Context

```typescript
// contexts/AuthContext.tsx
import { createContext, useContext, useEffect, useState } from 'react'

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      // Verify token and get user info
      verifyToken(token).then(setUser).finally(() => setIsLoading(false))
    } else {
      setIsLoading(false)
    }
  }, [])
  
  const login = async (email: string, password: string) => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    
    const data = await response.json()
    
    if (response.ok) {
      localStorage.setItem('token', data.token)
      setUser(data.user)
    } else {
      throw new Error(data.error)
    }
  }
  
  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
  }
  
  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
```

## File Upload

### Backend File Handling

```typescript
// upload.ts
import multer from 'multer'
import path from 'path'

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/')
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname))
  }
})

export const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
      cb(null, true)
    } else {
      cb(new Error('Only image and video files allowed'))
    }
  }
})
```

### Frontend File Upload

```typescript
// hooks/useFileUpload.ts
export function useFileUpload() {
  const [isUploading, setIsUploading] = useState(false)
  
  const uploadFile = async (file: File): Promise<string> => {
    setIsUploading(true)
    
    const formData = new FormData()
    formData.append('file', file)
    
    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      })
      
      const data = await response.json()
      return data.url
    } finally {
      setIsLoading(false)
    }
  }
  
  return { uploadFile, isUploading }
}
```

## Error Handling

### Global Error Handler

```typescript
// utils/errorHandler.ts
export class APIError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = 'APIError'
  }
}

export function handleAPIError(error: any) {
  if (error.status === 401) {
    // Redirect to login
    window.location.href = '/login'
  } else if (error.status === 403) {
    // Show permission denied message
    console.error('Permission denied')
  } else {
    // Show generic error message
    console.error('An error occurred:', error.message)
  }
}
```

## Performance Optimization

### Caching Strategy

```typescript
// lib/cache.ts
import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      retry: 3,
      refetchOnWindowFocus: false
    }
  }
})

// Prefetch user's feed on app load
export function prefetchUserData(userId: string) {
  queryClient.prefetchQuery({
    queryKey: ['posts'],
    queryFn: () => api.get('/posts/feed')
  })
  
  queryClient.prefetchQuery({
    queryKey: ['user', userId],
    queryFn: () => api.get(`/users/${userId}`)
  })
}
```

### Pagination

```typescript
// hooks/useInfinitePosts.ts
import { useInfiniteQuery } from '@tanstack/react-query'

export function useInfinitePosts() {
  return useInfiniteQuery({
    queryKey: ['posts'],
    queryFn: ({ pageParam = 0 }) => 
      api.get(`/posts/feed?offset=${pageParam}&limit=20`),
    getNextPageParam: (lastPage, pages) => 
      lastPage.length === 20 ? pages.length * 20 : undefined
  })
}
```

## Testing Backend Integration

### API Testing

```typescript
// tests/api.test.ts
import { render, screen, waitFor } from '@testing-library/react'
import { rest } from 'msw'
import { setupServer } from 'msw/node'
import PostFeed from '../components/PostFeed'

const server = setupServer(
  rest.get('/api/posts/feed', (req, res, ctx) => {
    return res(ctx.json([
      {
        id: '1',
        content: 'Test post',
        author: { name: 'Test User', username: 'testuser' },
        likes: 5,
        comments: 2
      }
    ]))
  })
)

beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

test('displays posts from API', async () => {
  render(<PostFeed />)
  
  await waitFor(() => {
    expect(screen.getByText('Test post')).toBeInTheDocument()
  })
})
```

## Next Steps

- **[Database Setup](./Database.md)** - Design your data layer
- **[Deployment](./Deployment.md)** - Deploy your backend
- **[Security](./Security.md)** - Secure your API endpoints