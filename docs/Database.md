# Database Setup Guide

This guide covers database design, setup, and optimization for your social network. We'll cover schema design, relationships, indexing, and migration strategies across different database systems.

## Database Selection

### PostgreSQL (Recommended)

**Best for**: Production systems requiring ACID compliance, complex queries, and scalability

**Advantages**:
- Strong consistency and reliability
- Excellent JSON support for flexible data
- Advanced indexing capabilities
- Full-text search built-in
- Mature ecosystem and tooling

**Setup**:
```sql
-- Create database
CREATE DATABASE social_network;

-- Create user (optional)
CREATE USER social_app WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE social_network TO social_app;
```

### MySQL

**Best for**: Traditional web applications, WordPress integration

**Setup**:
```sql
-- Create database
CREATE DATABASE social_network CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create user
CREATE USER 'social_app'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON social_network.* TO 'social_app'@'localhost';
```

### MongoDB

**Best for**: Rapid prototyping, flexible schemas, document-heavy applications

**Setup**:
```javascript
// Use MongoDB Atlas or local installation
use social_network

// Create user
db.createUser({
  user: "social_app",
  pwd: "your_secure_password",
  roles: ["readWrite"]
})
```

## Core Schema Design

### PostgreSQL Schema

#### Users Table

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    bio TEXT,
    avatar_url VARCHAR(500),
    cover_image_url VARCHAR(500),
    website VARCHAR(255),
    location VARCHAR(100),
    is_verified BOOLEAN DEFAULT FALSE,
    is_private BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at);
```

#### Posts Table

```sql
CREATE TABLE posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    image_urls TEXT[], -- Array of image URLs
    video_url VARCHAR(500),
    location VARCHAR(100),
    tags TEXT[], -- Array of hashtags
    is_pinned BOOLEAN DEFAULT FALSE,
    visibility VARCHAR(20) DEFAULT 'public' CHECK (visibility IN ('public', 'followers', 'private')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_posts_author_id ON posts(author_id);
CREATE INDEX idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX idx_posts_visibility ON posts(visibility);
CREATE INDEX idx_posts_tags ON posts USING GIN(tags);

-- Full-text search index
CREATE INDEX idx_posts_content_search ON posts USING GIN(to_tsvector('english', content));
```

#### Relationships Tables

```sql
-- User following relationships
CREATE TABLE follows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    follower_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    following_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(follower_id, following_id),
    CHECK (follower_id != following_id)
);

CREATE INDEX idx_follows_follower ON follows(follower_id);
CREATE INDEX idx_follows_following ON follows(following_id);

-- Post likes
CREATE TABLE post_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, post_id)
);

CREATE INDEX idx_post_likes_user ON post_likes(user_id);
CREATE INDEX idx_post_likes_post ON post_likes(post_id);

-- Post bookmarks
CREATE TABLE post_bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, post_id)
);

-- Comments
CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    parent_id UUID REFERENCES comments(id) ON DELETE CASCADE, -- For nested comments
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_comments_post ON comments(post_id);
CREATE INDEX idx_comments_author ON comments(author_id);
CREATE INDEX idx_comments_parent ON comments(parent_id);
```

#### Messaging System

```sql
-- Conversations
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type VARCHAR(20) DEFAULT 'direct' CHECK (type IN ('direct', 'group')),
    name VARCHAR(100), -- For group conversations
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Conversation participants
CREATE TABLE conversation_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    left_at TIMESTAMP WITH TIME ZONE,
    is_admin BOOLEAN DEFAULT FALSE,
    UNIQUE(conversation_id, user_id)
);

-- Messages
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT,
    message_type VARCHAR(20) DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'video', 'file')),
    media_url VARCHAR(500),
    reply_to_id UUID REFERENCES messages(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_messages_conversation ON messages(conversation_id, created_at DESC);
CREATE INDEX idx_messages_sender ON messages(sender_id);

-- Message read status
CREATE TABLE message_reads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    read_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(message_id, user_id)
);
```

#### Notifications System

```sql
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    actor_id UUID REFERENCES users(id) ON DELETE CASCADE, -- User who triggered notification
    type VARCHAR(50) NOT NULL CHECK (type IN (
        'like', 'comment', 'share', 'follow', 'mention', 
        'message', 'comment_reply', 'post_share', 'system'
    )),
    title VARCHAR(200) NOT NULL,
    message TEXT,
    related_post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
    related_comment_id UUID REFERENCES comments(id) ON DELETE CASCADE,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_notifications_recipient ON notifications(recipient_id, created_at DESC);
CREATE INDEX idx_notifications_unread ON notifications(recipient_id, is_read) WHERE is_read = FALSE;
```

#### Stories/Status System

```sql
CREATE TABLE stories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    media_url VARCHAR(500) NOT NULL,
    media_type VARCHAR(20) DEFAULT 'image' CHECK (media_type IN ('image', 'video')),
    caption TEXT,
    background_color VARCHAR(7), -- Hex color for text stories
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '24 hours'),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_stories_author ON stories(author_id);
CREATE INDEX idx_stories_active ON stories(expires_at) WHERE expires_at > NOW();

-- Story views
CREATE TABLE story_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    viewer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    viewed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(story_id, viewer_id)
);
```

### Database Views

Create views for commonly accessed data:

```sql
-- User stats view
CREATE VIEW user_stats AS
SELECT 
    u.id,
    u.username,
    u.name,
    COUNT(DISTINCT p.id) as posts_count,
    COUNT(DISTINCT f1.follower_id) as followers_count,
    COUNT(DISTINCT f2.following_id) as following_count
FROM users u
LEFT JOIN posts p ON u.id = p.author_id
LEFT JOIN follows f1 ON u.id = f1.following_id
LEFT JOIN follows f2 ON u.id = f2.follower_id
GROUP BY u.id, u.username, u.name;

-- Post engagement view
CREATE VIEW post_engagement AS
SELECT 
    p.id,
    p.content,
    p.created_at,
    u.username as author_username,
    COUNT(DISTINCT pl.user_id) as likes_count,
    COUNT(DISTINCT c.id) as comments_count,
    COUNT(DISTINCT pb.user_id) as bookmarks_count
FROM posts p
JOIN users u ON p.author_id = u.id
LEFT JOIN post_likes pl ON p.id = pl.post_id
LEFT JOIN comments c ON p.id = c.post_id
LEFT JOIN post_bookmarks pb ON p.id = pb.post_id
GROUP BY p.id, p.content, p.created_at, u.username;
```

## Database Migrations

### Using PostgreSQL with Node.js (Knex.js)

#### Setup Migration System

```javascript
// knexfile.js
module.exports = {
  development: {
    client: 'postgresql',
    connection: {
      host: 'localhost',
      database: 'social_network',
      user: 'social_app',
      password: 'your_secure_password'
    },
    migrations: {
      directory: './migrations'
    },
    seeds: {
      directory: './seeds'
    }
  },
  
  production: {
    client: 'postgresql',
    connection: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    migrations: {
      directory: './migrations'
    }
  }
}
```

#### Sample Migration

```javascript
// migrations/001_create_users.js
exports.up = function(knex) {
  return knex.schema.createTable('users', function(table) {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'))
    table.string('username', 50).unique().notNullable()
    table.string('email', 255).unique().notNullable()
    table.string('password_hash', 255).notNullable()
    table.string('name', 100).notNullable()
    table.text('bio')
    table.string('avatar_url', 500)
    table.boolean('is_verified').defaultTo(false)
    table.timestamps(true, true)
    
    table.index('username')
    table.index('email')
  })
}

exports.down = function(knex) {
  return knex.schema.dropTable('users')
}
```

### Using Python with Alembic

#### Setup

```python
# alembic/env.py
from alembic import context
from sqlalchemy import engine_from_config, pool
from your_app.models import Base

target_metadata = Base.metadata

def run_migrations_online():
    connectable = engine_from_config(
        context.config.get_section(context.config.config_ini_section),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection, target_metadata=target_metadata
        )

        with context.begin_transaction():
            context.run_migrations()
```

#### Migration Commands

```bash
# Create migration
alembic revision --autogenerate -m "Create users table"

# Run migrations
alembic upgrade head

# Rollback
alembic downgrade -1
```

## Database Optimization

### Indexing Strategy

```sql
-- Composite indexes for common queries
CREATE INDEX idx_posts_author_created ON posts(author_id, created_at DESC);
CREATE INDEX idx_follows_follower_created ON follows(follower_id, created_at DESC);

-- Partial indexes for active records
CREATE INDEX idx_active_users ON users(last_active) WHERE last_active > NOW() - INTERVAL '30 days';

-- Expression indexes
CREATE INDEX idx_users_username_lower ON users(LOWER(username));
```

### Query Performance

#### Optimized Feed Query

```sql
-- Get user's feed with engagement counts
WITH user_feed AS (
    SELECT p.*, u.username, u.name, u.avatar_url
    FROM posts p
    JOIN users u ON p.author_id = u.id
    WHERE p.author_id IN (
        SELECT following_id FROM follows WHERE follower_id = $1
    ) OR p.author_id = $1
    ORDER BY p.created_at DESC
    LIMIT 20 OFFSET $2
),
engagement_counts AS (
    SELECT 
        p.id,
        COUNT(DISTINCT pl.user_id) as likes_count,
        COUNT(DISTINCT c.id) as comments_count
    FROM user_feed p
    LEFT JOIN post_likes pl ON p.id = pl.post_id
    LEFT JOIN comments c ON p.id = c.post_id
    GROUP BY p.id
)
SELECT 
    uf.*,
    ec.likes_count,
    ec.comments_count,
    EXISTS(SELECT 1 FROM post_likes WHERE post_id = uf.id AND user_id = $1) as is_liked,
    EXISTS(SELECT 1 FROM post_bookmarks WHERE post_id = uf.id AND user_id = $1) as is_bookmarked
FROM user_feed uf
JOIN engagement_counts ec ON uf.id = ec.id
ORDER BY uf.created_at DESC;
```

### Connection Pooling

#### Node.js with pg

```javascript
// database.js
const { Pool } = require('pg')

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 20, // Maximum connections
  min: 5,  // Minimum connections
  idle: 10000, // Close idle connections after 10s
  connectionTimeoutMillis: 5000
})

module.exports = {
  query: (text, params) => pool.query(text, params),
  getClient: () => pool.connect()
}
```

## Data Seeding

### Sample Data

```javascript
// seeds/01_users.js
exports.seed = function(knex) {
  return knex('users').del()
    .then(function () {
      return knex('users').insert([
        {
          username: 'johndoe',
          email: 'john@example.com',
          password_hash: '$2b$12$...',
          name: 'John Doe',
          bio: 'Software developer from San Francisco'
        },
        {
          username: 'janedoe',
          email: 'jane@example.com',
          password_hash: '$2b$12$...',
          name: 'Jane Doe',
          bio: 'Designer and coffee enthusiast'
        }
      ])
    })
}
```

## Backup and Recovery

### PostgreSQL Backup Strategy

```bash
#!/bin/bash
# backup.sh

DB_NAME="social_network"
BACKUP_DIR="/backups"
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup
pg_dump -h localhost -U social_app -d $DB_NAME -f "$BACKUP_DIR/backup_$DATE.sql"

# Compress backup
gzip "$BACKUP_DIR/backup_$DATE.sql"

# Keep only last 30 days
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +30 -delete
```

### Automated Backups

```yaml
# docker-compose.yml backup service
version: '3.8'
services:
  db-backup:
    image: postgres:15
    environment:
      PGPASSWORD: ${DB_PASSWORD}
    volumes:
      - ./backups:/backups
      - ./backup.sh:/backup.sh
    command: /bin/bash -c "chmod +x /backup.sh && /backup.sh"
    depends_on:
      - postgres
    restart: "no"
```

## Security Considerations

### Database Security

```sql
-- Row Level Security (RLS) for user privacy
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY posts_visibility ON posts
FOR SELECT
USING (
    visibility = 'public' OR
    author_id = current_user_id() OR
    (visibility = 'followers' AND EXISTS(
        SELECT 1 FROM follows 
        WHERE following_id = author_id AND follower_id = current_user_id()
    ))
);

-- Prevent SQL injection with prepared statements
CREATE FUNCTION get_user_posts(user_uuid UUID, limit_count INTEGER)
RETURNS TABLE(id UUID, content TEXT, created_at TIMESTAMPTZ)
LANGUAGE sql STABLE
AS $$
    SELECT p.id, p.content, p.created_at
    FROM posts p
    WHERE p.author_id = user_uuid
    ORDER BY p.created_at DESC
    LIMIT limit_count;
$$;
```

### Connection Security

```javascript
// Use SSL connections in production
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? {
    rejectUnauthorized: false
  } : false
})
```

## Monitoring and Analytics

### Query Performance Monitoring

```sql
-- Enable query logging
ALTER SYSTEM SET log_statement = 'all';
ALTER SYSTEM SET log_min_duration_statement = 1000; -- Log queries > 1s

-- Query performance analysis
SELECT 
    query,
    calls,
    total_time,
    mean_time,
    rows
FROM pg_stat_statements
ORDER BY mean_time DESC;
```

### Database Health Monitoring

```javascript
// health-check.js
const db = require('./database')

async function checkHealth() {
    const checks = {
        database: false,
        connection_pool: false,
        disk_space: false
    }
    
    try {
        // Test database connection
        await db.query('SELECT 1')
        checks.database = true
        
        // Check connection pool
        const pool_info = await db.query('SELECT count(*) FROM pg_stat_activity')
        checks.connection_pool = pool_info.rows[0].count < 100
        
        // Check disk space
        const disk_info = await db.query("SELECT pg_database_size('social_network') as size")
        checks.disk_space = disk_info.rows[0].size < 10 * 1024 * 1024 * 1024 // 10GB
        
    } catch (error) {
        console.error('Health check failed:', error)
    }
    
    return checks
}
```

## Scaling Strategies

### Read Replicas

```javascript
// database-cluster.js
const master = new Pool({ connectionString: process.env.MASTER_DB_URL })
const replica = new Pool({ connectionString: process.env.REPLICA_DB_URL })

module.exports = {
    write: (text, params) => master.query(text, params),
    read: (text, params) => replica.query(text, params)
}
```

### Sharding Strategy

```sql
-- User-based sharding
CREATE TABLE posts_shard_1 (
    CHECK (hashtext(author_id::text) % 4 = 0)
) INHERITS (posts);

CREATE TABLE posts_shard_2 (
    CHECK (hashtext(author_id::text) % 4 = 1)
) INHERITS (posts);
```

## Next Steps

- **[Security Guide](./Security.md)** - Secure your database and application
- **[Deployment Guide](./Deployment.md)** - Deploy your database to production
- **[Troubleshooting](./Troubleshooting.md)** - Common database issues and solutions