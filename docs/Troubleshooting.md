# Troubleshooting Guide

This guide covers common issues you might encounter when building your social network with DGRE, along with step-by-step solutions and debugging techniques.

## Installation Issues

### Node.js and npm Problems

**Issue: "node: command not found"**
```bash
# Check if Node.js is installed
node --version
npm --version

# Install Node.js (Ubuntu/Debian)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install Node.js (macOS with Homebrew)
brew install node

# Install Node.js (Windows)
# Download from https://nodejs.org/
```

**Issue: npm permission errors**
```bash
# Fix npm permissions (Linux/macOS)
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'
echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.bashrc
source ~/.bashrc

# Or use npx for one-time commands
npx create-react-app my-social-network
```

**Issue: Package installation fails**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall packages
npm install

# Try with legacy peer deps if needed
npm install --legacy-peer-deps
```

### TypeScript Configuration Issues

**Issue: "Cannot find module '@/components/...'"**

Check your `tsconfig.json` includes the correct path mapping:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

**Issue: TypeScript errors with DGRE components**

Ensure you have all required type definitions:

```bash
npm install --save-dev @types/react @types/react-dom @types/node
```

### Tailwind CSS Setup Issues

**Issue: Tailwind styles not loading**

1. Verify `tailwind.config.js` includes all content paths:
```javascript
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./pages/**/*.{js,jsx,ts,tsx}"
  ],
  // ... rest of config
}
```

2. Check that your main CSS file imports Tailwind:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

3. Ensure PostCSS is configured:
```javascript
// postcss.config.js
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

**Issue: Custom CSS variables not working**

Verify the CSS variable format in your `index.css`:
```css
:root {
  --primary: 221 83% 53%; /* Note: No hsl() wrapper, space-separated values */
}
```

## Component Issues

### Import/Export Errors

**Issue: "Cannot resolve module" errors**

1. Check file extensions and case sensitivity
2. Verify the component is properly exported:
```typescript
// Correct export
export default function MyComponent() { ... }
// or
export { MyComponent }

// Correct import
import MyComponent from './MyComponent'
// or
import { MyComponent } from './MyComponent'
```

3. Check for circular imports:
```bash
# Use madge to detect circular dependencies
npm install -g madge
madge --circular --extensions js,jsx,ts,tsx src/
```

### Props and Type Errors

**Issue: TypeScript prop validation errors**

Define proper interfaces for your components:
```typescript
// Define clear interfaces
interface PostCardProps {
  post: {
    id: string
    content: string
    author: {
      name: string
      username: string
    }
    // ... other required properties
  }
  onLike?: (postId: string) => void
}

// Use the interface
export function PostCard({ post, onLike }: PostCardProps) {
  // Component implementation
}
```

**Issue: "Property does not exist" errors**

Add optional chaining and proper type guards:
```typescript
// Safe property access
const authorName = post?.author?.name ?? 'Unknown'

// Type guard
if (post && post.author && post.author.name) {
  console.log(post.author.name)
}
```

## Styling Issues

### Theme and Color Problems

**Issue: Dark mode not working**

1. Ensure your app has the theme provider:
```typescript
// App.tsx
import { ThemeProvider } from './contexts/ThemeContext'

function App() {
  return (
    <ThemeProvider>
      <YourComponents />
    </ThemeProvider>
  )
}
```

2. Check that the dark class is applied to html/body:
```javascript
// Theme toggle function
const toggleTheme = () => {
  const isDark = document.documentElement.classList.contains('dark')
  
  if (isDark) {
    document.documentElement.classList.remove('dark')
    localStorage.setItem('theme', 'light')
  } else {
    document.documentElement.classList.add('dark')
    localStorage.setItem('theme', 'dark')
  }
}
```

3. Verify dark mode CSS variables are defined:
```css
.dark {
  --background: 222 84% 4%;
  --foreground: 210 40% 98%;
  /* ... other dark mode variables */
}
```

**Issue: Colors not displaying correctly**

1. Check HSL format in CSS variables (space-separated, no hsl() wrapper):
```css
/* Correct */
:root {
  --primary: 221 83% 53%;
}

/* Incorrect */
:root {
  --primary: hsl(221, 83%, 53%);
}
```

2. Verify Tailwind config uses the correct format:
```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: "hsl(var(--primary) / <alpha-value>)",
      }
    }
  }
}
```

### Layout and Responsive Issues

**Issue: Components not responsive**

1. Use proper Tailwind responsive prefixes:
```jsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
  {/* Content */}
</div>
```

2. Test on different screen sizes:
```bash
# Use browser dev tools or install responsive design tester
npm install -g browser-sync
browser-sync start --server --files "**/*.html, **/*.css, **/*.js"
```

**Issue: Flexbox/Grid layout problems**

1. Debug with browser dev tools
2. Add temporary borders to visualize layout:
```css
/* Temporary debugging styles */
.debug * {
  border: 1px solid red !important;
}
```

3. Common flexbox fixes:
```css
/* Ensure flex container has height */
.flex-container {
  min-height: 100vh;
}

/* Prevent flex items from shrinking */
.flex-item {
  flex-shrink: 0;
}
```

## Performance Issues

### Slow Rendering and Updates

**Issue: Components re-rendering too often**

1. Use React DevTools Profiler to identify performance bottlenecks

2. Memoize expensive calculations:
```typescript
import { useMemo, useCallback } from 'react'

function ExpensiveComponent({ data }) {
  // Memoize expensive computations
  const processedData = useMemo(() => {
    return data.map(item => expensiveProcess(item))
  }, [data])

  // Memoize callback functions
  const handleClick = useCallback((id) => {
    // Handle click
  }, [])

  return <div>{/* Component JSX */}</div>
}
```

3. Use React.memo for components:
```typescript
export const OptimizedComponent = React.memo(function OptimizedComponent(props) {
  return <div>{/* Component content */}</div>
})
```

**Issue: Large lists causing performance problems**

Implement virtualization:
```bash
npm install react-window react-window-infinite-loader
```

```typescript
import { FixedSizeList as List } from 'react-window'

function VirtualizedList({ items }) {
  const Row = ({ index, style }) => (
    <div style={style}>
      <PostCard post={items[index]} />
    </div>
  )

  return (
    <List
      height={600}
      itemCount={items.length}
      itemSize={200}
    >
      {Row}
    </List>
  )
}
```

### Memory Leaks

**Issue: Memory usage increasing over time**

1. Clean up subscriptions and event listeners:
```typescript
useEffect(() => {
  const subscription = someObservable.subscribe(handleData)
  
  return () => {
    subscription.unsubscribe()
  }
}, [])

useEffect(() => {
  const handleResize = () => { /* handler */ }
  window.addEventListener('resize', handleResize)
  
  return () => {
    window.removeEventListener('resize', handleResize)
  }
}, [])
```

2. Use AbortController for fetch requests:
```typescript
useEffect(() => {
  const abortController = new AbortController()
  
  fetch('/api/data', { signal: abortController.signal })
    .then(response => response.json())
    .then(data => setData(data))
    .catch(error => {
      if (error.name !== 'AbortError') {
        console.error('Fetch error:', error)
      }
    })
  
  return () => {
    abortController.abort()
  }
}, [])
```

## Backend Integration Issues

### API Connection Problems

**Issue: CORS errors**

1. Configure CORS in your backend:
```javascript
// Node.js/Express
const cors = require('cors')
app.use(cors({
  origin: ['http://localhost:3000', 'https://yourdomain.com'],
  credentials: true
}))
```

2. For development, add proxy to `package.json`:
```json
{
  "name": "your-app",
  "proxy": "http://localhost:5000",
  "scripts": { /* ... */ }
}
```

**Issue: Authentication token problems**

1. Check token storage and retrieval:
```typescript
// Store token securely
const setToken = (token: string) => {
  localStorage.setItem('authToken', token)
  // Or use httpOnly cookies for better security
}

// Include token in requests
const apiCall = async (url: string, options = {}) => {
  const token = localStorage.getItem('authToken')
  
  return fetch(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options.headers
    }
  })
}
```

2. Handle token expiration:
```typescript
const handleApiResponse = async (response: Response) => {
  if (response.status === 401) {
    // Token expired, redirect to login
    localStorage.removeItem('authToken')
    window.location.href = '/login'
    return
  }
  
  return response.json()
}
```

### Database Connection Issues

**Issue: Database connection timeouts**

1. Check database configuration:
```javascript
// PostgreSQL connection
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
})
```

2. Test database connectivity:
```javascript
// Test connection
async function testConnection() {
  try {
    const client = await pool.connect()
    const result = await client.query('SELECT NOW()')
    console.log('Database connected:', result.rows[0])
    client.release()
  } catch (error) {
    console.error('Database connection error:', error)
  }
}
```

**Issue: SQL query errors**

1. Use parameterized queries to prevent SQL injection:
```javascript
// Correct - parameterized query
const result = await client.query(
  'SELECT * FROM posts WHERE author_id = $1',
  [userId]
)

// Incorrect - vulnerable to SQL injection
const result = await client.query(
  `SELECT * FROM posts WHERE author_id = ${userId}`
)
```

2. Handle query errors gracefully:
```javascript
async function getUser(userId) {
  try {
    const result = await client.query(
      'SELECT * FROM users WHERE id = $1',
      [userId]
    )
    return result.rows[0]
  } catch (error) {
    console.error('Query error:', error)
    throw new Error('Failed to fetch user')
  }
}
```

## Deployment Issues

### Build Problems

**Issue: Build failing in production**

1. Check for TypeScript errors:
```bash
npx tsc --noEmit
```

2. Verify all dependencies are in the correct section:
```json
{
  "dependencies": {
    // Production dependencies here
  },
  "devDependencies": {
    // Development-only dependencies here
  }
}
```

3. Set proper environment variables:
```bash
# .env.production
NODE_ENV=production
REACT_APP_API_URL=https://api.yourdomain.com
```

**Issue: Static assets not loading**

1. Check public path configuration:
```javascript
// vite.config.js
export default defineConfig({
  base: '/your-app-path/',
  // ... other config
})
```

2. Verify asset paths in your code:
```typescript
// Use proper import syntax
import logoUrl from './assets/logo.png'

// Or for public folder assets
const publicAssetUrl = '/favicon.ico'
```

### Docker Deployment Issues

**Issue: Docker build failures**

1. Optimize Dockerfile:
```dockerfile
# Use specific Node.js version
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files first (better caching)
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Build application
RUN npm run build

# Expose port
EXPOSE 3000

# Start application
CMD ["npm", "start"]
```

2. Use .dockerignore:
```
node_modules
npm-debug.log
.git
.gitignore
README.md
.env
coverage
.nyc_output
```

**Issue: Container not accessible**

1. Ensure port binding:
```bash
docker run -p 3000:3000 your-app-name
```

2. Check application binds to 0.0.0.0:
```javascript
// Bind to all interfaces
app.listen(port, '0.0.0.0', () => {
  console.log(`Server running on port ${port}`)
})
```

### SSL/HTTPS Issues

**Issue: SSL certificate problems**

1. Verify certificate installation:
```bash
# Test SSL certificate
openssl s_client -connect yourdomain.com:443 -servername yourdomain.com

# Check certificate expiration
echo | openssl s_client -connect yourdomain.com:443 2>/dev/null | openssl x509 -noout -dates
```

2. Ensure proper nginx configuration:
```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    ssl_certificate /path/to/certificate.pem;
    ssl_certificate_key /path/to/private-key.pem;
    
    # Strong SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
}
```

## Database Issues

### Migration Problems

**Issue: Migration failures**

1. Backup database before migrations:
```bash
pg_dump -h hostname -U username -d database_name > backup.sql
```

2. Run migrations in transaction:
```javascript
async function runMigration() {
  const client = await pool.connect()
  
  try {
    await client.query('BEGIN')
    
    // Run migration queries
    await client.query('ALTER TABLE posts ADD COLUMN new_field TEXT')
    
    await client.query('COMMIT')
    console.log('Migration completed successfully')
  } catch (error) {
    await client.query('ROLLBACK')
    console.error('Migration failed:', error)
    throw error
  } finally {
    client.release()
  }
}
```

**Issue: Data consistency problems**

1. Use foreign key constraints:
```sql
ALTER TABLE posts 
ADD CONSTRAINT fk_author 
FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE;
```

2. Implement proper indexing:
```sql
-- Performance indexes
CREATE INDEX idx_posts_author_id ON posts(author_id);
CREATE INDEX idx_posts_created_at ON posts(created_at DESC);

-- Compound indexes for common queries
CREATE INDEX idx_posts_author_created ON posts(author_id, created_at DESC);
```

## Security Issues

### XSS Prevention

**Issue: Cross-site scripting vulnerabilities**

1. Sanitize user input:
```typescript
import DOMPurify from 'dompurify'

const sanitizeContent = (content: string) => {
  return DOMPurify.sanitize(content, {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'a'],
    ALLOWED_ATTR: ['href', 'target']
  })
}

// Use in component
function PostContent({ content }: { content: string }) {
  const sanitizedContent = sanitizeContent(content)
  return <div dangerouslySetInnerHTML={{ __html: sanitizedContent }} />
}
```

2. Implement Content Security Policy:
```javascript
// Express middleware
app.use((req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'"
  )
  next()
})
```

### Authentication Issues

**Issue: Session management problems**

1. Implement secure session configuration:
```javascript
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}))
```

2. Use CSRF protection:
```javascript
const csrf = require('csurf')
app.use(csrf({ cookie: true }))

app.use((req, res, next) => {
  res.locals.csrfToken = req.csrfToken()
  next()
})
```

## Performance Optimization

### Slow Query Performance

**Issue: Database queries taking too long**

1. Analyze query performance:
```sql
-- PostgreSQL query analysis
EXPLAIN ANALYZE SELECT * FROM posts 
WHERE author_id = 'user-id' 
ORDER BY created_at DESC 
LIMIT 20;
```

2. Add appropriate indexes:
```sql
-- For filtering and sorting
CREATE INDEX idx_posts_author_created ON posts(author_id, created_at DESC);

-- For full-text search
CREATE INDEX idx_posts_content_search ON posts 
USING gin(to_tsvector('english', content));
```

3. Optimize queries:
```sql
-- Use LIMIT to reduce data transfer
SELECT posts.*, users.username, users.avatar_url
FROM posts
JOIN users ON posts.author_id = users.id
WHERE posts.author_id IN (
  SELECT following_id FROM follows WHERE follower_id = $1
)
ORDER BY posts.created_at DESC
LIMIT 20 OFFSET $2;
```

### Large File Upload Issues

**Issue: File uploads failing or timing out**

1. Configure proper limits:
```javascript
// Express configuration
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ limit: '50mb', extended: true }))

// Multer configuration
const upload = multer({
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
    fieldSize: 10 * 1024 * 1024
  }
})
```

2. Implement chunked uploads:
```typescript
// Client-side chunked upload
async function uploadLargeFile(file: File) {
  const chunkSize = 1024 * 1024 // 1MB chunks
  const totalChunks = Math.ceil(file.size / chunkSize)
  
  for (let i = 0; i < totalChunks; i++) {
    const start = i * chunkSize
    const end = Math.min(start + chunkSize, file.size)
    const chunk = file.slice(start, end)
    
    const formData = new FormData()
    formData.append('chunk', chunk)
    formData.append('chunkIndex', i.toString())
    formData.append('totalChunks', totalChunks.toString())
    formData.append('filename', file.name)
    
    await fetch('/api/upload-chunk', {
      method: 'POST',
      body: formData
    })
  }
}
```

## Monitoring and Debugging

### Logging and Error Tracking

**Issue: Difficulty tracking errors in production**

1. Implement structured logging:
```javascript
const winston = require('winston')

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
})

// Use in your application
logger.error('Database connection failed', {
  error: error.message,
  stack: error.stack,
  userId: req.user?.id
})
```

2. Set up error boundaries in React:
```typescript
class ErrorBoundary extends React.Component {
  constructor(props: any) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo)
    // Report to error tracking service
  }

  render() {
    if (this.state.hasError) {
      return <div>Something went wrong. Please refresh the page.</div>
    }

    return this.props.children
  }
}
```

### Health Checks

**Issue: No visibility into application health**

1. Implement health check endpoints:
```javascript
app.get('/health', async (req, res) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    checks: {
      database: 'ok',
      redis: 'ok',
      disk: 'ok'
    }
  }

  try {
    // Test database
    await pool.query('SELECT 1')
  } catch (error) {
    health.checks.database = 'error'
    health.status = 'error'
  }

  try {
    // Test Redis
    await redis.ping()
  } catch (error) {
    health.checks.redis = 'error'
    health.status = 'error'
  }

  const statusCode = health.status === 'ok' ? 200 : 503
  res.status(statusCode).json(health)
})
```

2. Monitor key metrics:
```javascript
// Prometheus metrics
const prometheus = require('prom-client')

const httpRequestDuration = new prometheus.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status']
})

app.use((req, res, next) => {
  const start = Date.now()
  
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000
    httpRequestDuration
      .labels(req.method, req.route?.path || req.path, res.statusCode)
      .observe(duration)
  })
  
  next()
})
```

## Getting Help

### Community Resources

1. **GitHub Issues**: Check the DGRE repository for similar issues
2. **Stack Overflow**: Search for React, TypeScript, and Tailwind CSS questions
3. **Documentation**: Refer to official docs for React, Tailwind CSS, and other dependencies

### Creating Bug Reports

When reporting issues, include:

1. **Environment Information**:
```bash
node --version
npm --version
npx react-scripts --version  # or your build tool version
```

2. **Error Messages**: Include complete error messages and stack traces

3. **Reproduction Steps**: Provide minimal code example that reproduces the issue

4. **Browser Information**: Include browser version and developer console errors

5. **Configuration Files**: Share relevant config files (package.json, tailwind.config.js, etc.)

### Debug Mode

Enable debug logging:
```bash
# Enable debug mode
DEBUG=* npm start

# Or for specific modules
DEBUG=express:* npm start
```

This troubleshooting guide covers the most common issues you'll encounter. For more specific problems, consult the documentation of the individual tools and libraries you're using, or seek help from the community resources mentioned above.