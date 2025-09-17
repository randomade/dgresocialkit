# Security Guide

This comprehensive security guide covers all aspects of securing your social network platform, from authentication and authorization to data protection and privacy compliance.

## Authentication & Authorization

### Password Security

#### Strong Password Hashing

```javascript
// Node.js with bcrypt
const bcrypt = require('bcrypt')
const SALT_ROUNDS = 12

async function hashPassword(password) {
    // Validate password strength first
    if (!isPasswordStrong(password)) {
        throw new Error('Password does not meet security requirements')
    }
    
    return await bcrypt.hash(password, SALT_ROUNDS)
}

async function verifyPassword(password, hash) {
    return await bcrypt.compare(password, hash)
}

function isPasswordStrong(password) {
    // At least 8 characters, 1 uppercase, 1 lowercase, 1 number, 1 special char
    const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
    return strongPasswordRegex.test(password)
}
```

#### Password Policy Implementation

```typescript
// Frontend password validation
export const passwordRequirements = {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    maxLength: 128,
    commonPasswordsBlacklist: [
        'password', '123456', 'password123', 'admin', 'qwerty'
    ]
}

export function validatePassword(password: string): string[] {
    const errors: string[] = []
    
    if (password.length < passwordRequirements.minLength) {
        errors.push(`Password must be at least ${passwordRequirements.minLength} characters long`)
    }
    
    if (passwordRequirements.requireUppercase && !/[A-Z]/.test(password)) {
        errors.push('Password must contain at least one uppercase letter')
    }
    
    if (passwordRequirements.requireLowercase && !/[a-z]/.test(password)) {
        errors.push('Password must contain at least one lowercase letter')
    }
    
    if (passwordRequirements.requireNumbers && !/\d/.test(password)) {
        errors.push('Password must contain at least one number')
    }
    
    if (passwordRequirements.requireSpecialChars && !/[@$!%*?&]/.test(password)) {
        errors.push('Password must contain at least one special character')
    }
    
    if (passwordRequirements.commonPasswordsBlacklist.includes(password.toLowerCase())) {
        errors.push('Password is too common, please choose a different one')
    }
    
    return errors
}
```

### JWT Implementation

#### Secure JWT Configuration

```javascript
// jwt-utils.js
const jwt = require('jsonwebtoken')
const crypto = require('crypto')

const JWT_CONFIG = {
    accessTokenSecret: process.env.JWT_ACCESS_SECRET,
    refreshTokenSecret: process.env.JWT_REFRESH_SECRET,
    accessTokenExpiry: '15m',
    refreshTokenExpiry: '7d',
    issuer: 'your-social-network',
    audience: 'your-social-network-users'
}

function generateTokens(user) {
    const payload = {
        userId: user.id,
        username: user.username,
        role: user.role
    }
    
    const accessToken = jwt.sign(
        payload,
        JWT_CONFIG.accessTokenSecret,
        {
            expiresIn: JWT_CONFIG.accessTokenExpiry,
            issuer: JWT_CONFIG.issuer,
            audience: JWT_CONFIG.audience,
            jwtid: crypto.randomUUID()
        }
    )
    
    const refreshToken = jwt.sign(
        { userId: user.id },
        JWT_CONFIG.refreshTokenSecret,
        {
            expiresIn: JWT_CONFIG.refreshTokenExpiry,
            issuer: JWT_CONFIG.issuer,
            audience: JWT_CONFIG.audience,
            jwtid: crypto.randomUUID()
        }
    )
    
    return { accessToken, refreshToken }
}

function verifyAccessToken(token) {
    try {
        return jwt.verify(token, JWT_CONFIG.accessTokenSecret, {
            issuer: JWT_CONFIG.issuer,
            audience: JWT_CONFIG.audience
        })
    } catch (error) {
        throw new Error('Invalid access token')
    }
}
```

#### Token Storage Strategy

```typescript
// Frontend secure token storage
class TokenStorage {
    private static readonly ACCESS_TOKEN_KEY = 'access_token'
    private static readonly REFRESH_TOKEN_KEY = 'refresh_token'
    
    // Store refresh token in httpOnly cookie
    static setRefreshToken(token: string) {
        document.cookie = `${this.REFRESH_TOKEN_KEY}=${token}; httpOnly; secure; sameSite=strict; max-age=${7 * 24 * 60 * 60}` // 7 days
    }
    
    // Store access token in memory (more secure than localStorage)
    private static accessToken: string | null = null
    
    static setAccessToken(token: string) {
        this.accessToken = token
    }
    
    static getAccessToken(): string | null {
        return this.accessToken
    }
    
    static clearTokens() {
        this.accessToken = null
        document.cookie = `${this.REFRESH_TOKEN_KEY}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`
    }
}
```

### Multi-Factor Authentication (2FA)

#### TOTP Implementation

```javascript
// 2fa-utils.js
const speakeasy = require('speakeasy')
const QRCode = require('qrcode')

async function generate2FASecret(username) {
    const secret = speakeasy.generateSecret({
        name: `YourSocialNetwork (${username})`,
        issuer: 'YourSocialNetwork',
        length: 20
    })
    
    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url)
    
    return {
        secret: secret.base32,
        qrCode: qrCodeUrl,
        manualEntryKey: secret.base32
    }
}

function verify2FAToken(token, secret) {
    return speakeasy.totp.verify({
        secret: secret,
        encoding: 'base32',
        token: token,
        window: 2 // Allow 2-step time window for clock skew
    })
}

// Backup codes generation
function generateBackupCodes() {
    const codes = []
    for (let i = 0; i < 10; i++) {
        codes.push(crypto.randomBytes(4).toString('hex').toUpperCase())
    }
    return codes
}
```

## Input Validation & Sanitization

### Server-side Validation

```javascript
// validation-middleware.js
const { body, param, query, validationResult } = require('express-validator')
const DOMPurify = require('dompurify')
const { JSDOM } = require('jsdom')

const window = new JSDOM('').window
const purify = DOMPurify(window)

// Post content validation
const validatePost = [
    body('content')
        .isLength({ min: 1, max: 2000 })
        .withMessage('Post content must be between 1 and 2000 characters')
        .customSanitizer(value => {
            // Sanitize HTML content but allow basic formatting
            return purify.sanitize(value, {
                ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'a'],
                ALLOWED_ATTR: ['href', 'target']
            })
        }),
    
    body('tags')
        .optional()
        .isArray({ max: 10 })
        .withMessage('Maximum 10 tags allowed')
        .custom(tags => {
            return tags.every(tag => 
                typeof tag === 'string' && 
                tag.length <= 50 && 
                /^[a-zA-Z0-9_]+$/.test(tag)
            )
        }),
    
    body('image_urls')
        .optional()
        .isArray({ max: 4 })
        .withMessage('Maximum 4 images allowed')
        .custom(urls => {
            return urls.every(url => {
                try {
                    const parsedUrl = new URL(url)
                    return ['http:', 'https:'].includes(parsedUrl.protocol)
                } catch {
                    return false
                }
            })
        })
]

// Username validation
const validateUsername = [
    body('username')
        .isLength({ min: 3, max: 30 })
        .withMessage('Username must be between 3 and 30 characters')
        .matches(/^[a-zA-Z0-9_]+$/)
        .withMessage('Username can only contain letters, numbers, and underscores')
        .custom(async (username) => {
            const existingUser = await User.findOne({ username: username.toLowerCase() })
            if (existingUser) {
                throw new Error('Username already exists')
            }
        })
]

// Error handling middleware
function handleValidationErrors(req, res, next) {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
        return res.status(400).json({
            error: 'Validation failed',
            details: errors.array()
        })
    }
    next()
}
```

### Client-side Validation

```typescript
// form-validation.ts
import DOMPurify from 'dompurify'

export function sanitizeInput(input: string): string {
    return DOMPurify.sanitize(input, { 
        ALLOWED_TAGS: [],
        ALLOWED_ATTR: []
    })
}

export function validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
}

export function validateUsername(username: string): string[] {
    const errors: string[] = []
    
    if (username.length < 3 || username.length > 30) {
        errors.push('Username must be between 3 and 30 characters')
    }
    
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        errors.push('Username can only contain letters, numbers, and underscores')
    }
    
    if (username.startsWith('_') || username.endsWith('_')) {
        errors.push('Username cannot start or end with underscore')
    }
    
    return errors
}

// Real-time validation hook
export function useFormValidation<T>(initialValues: T, validationRules: Record<keyof T, (value: any) => string[]>) {
    const [values, setValues] = useState(initialValues)
    const [errors, setErrors] = useState<Partial<Record<keyof T, string[]>>>({})
    
    const validate = useCallback((field: keyof T, value: any) => {
        const fieldErrors = validationRules[field]?.(value) || []
        setErrors(prev => ({ ...prev, [field]: fieldErrors }))
        return fieldErrors.length === 0
    }, [validationRules])
    
    const setValue = useCallback((field: keyof T, value: any) => {
        setValues(prev => ({ ...prev, [field]: value }))
        validate(field, value)
    }, [validate])
    
    return { values, errors, setValue, validate }
}
```

## SQL Injection Prevention

### Parameterized Queries

```javascript
// secure-database.js
class SecureDatabase {
    constructor(pool) {
        this.pool = pool
    }
    
    // Always use parameterized queries
    async getUserPosts(userId, limit = 20, offset = 0) {
        const query = `
            SELECT p.*, u.username, u.name, u.avatar_url,
                   COUNT(DISTINCT pl.user_id) as like_count,
                   COUNT(DISTINCT c.id) as comment_count
            FROM posts p
            JOIN users u ON p.author_id = u.id
            LEFT JOIN post_likes pl ON p.id = pl.post_id
            LEFT JOIN comments c ON p.id = c.post_id
            WHERE p.author_id = $1
            GROUP BY p.id, u.username, u.name, u.avatar_url
            ORDER BY p.created_at DESC
            LIMIT $2 OFFSET $3
        `
        
        return await this.pool.query(query, [userId, limit, offset])
    }
    
    // Dynamic query builder with parameter validation
    async searchPosts(searchParams) {
        let query = `
            SELECT p.*, u.username, u.name, u.avatar_url
            FROM posts p
            JOIN users u ON p.author_id = u.id
            WHERE 1=1
        `
        const params = []
        let paramIndex = 1
        
        if (searchParams.content) {
            query += ` AND to_tsvector('english', p.content) @@ plainto_tsquery('english', $${paramIndex})`
            params.push(searchParams.content)
            paramIndex++
        }
        
        if (searchParams.tags && Array.isArray(searchParams.tags)) {
            query += ` AND p.tags && $${paramIndex}`
            params.push(searchParams.tags)
            paramIndex++
        }
        
        if (searchParams.dateFrom) {
            query += ` AND p.created_at >= $${paramIndex}`
            params.push(searchParams.dateFrom)
            paramIndex++
        }
        
        query += ` ORDER BY p.created_at DESC LIMIT $${paramIndex}`
        params.push(searchParams.limit || 20)
        
        return await this.pool.query(query, params)
    }
}
```

### ORM Security

```javascript
// Using Sequelize with security best practices
const { Model, DataTypes, Op } = require('sequelize')

class Post extends Model {
    static associate(models) {
        this.belongsTo(models.User, { foreignKey: 'author_id' })
        this.belongsToMany(models.User, { 
            through: 'post_likes', 
            foreignKey: 'post_id',
            otherKey: 'user_id'
        })
    }
    
    // Safe search method
    static async searchPosts(query, options = {}) {
        const whereClause = {}
        
        if (query.content) {
            // Use full-text search instead of LIKE to prevent injection
            whereClause[Op.and] = sequelize.literal(`to_tsvector('english', content) @@ plainto_tsquery('english', :searchContent)`)
        }
        
        if (query.tags) {
            whereClause.tags = {
                [Op.overlap]: query.tags // PostgreSQL array overlap
            }
        }
        
        return await this.findAll({
            where: whereClause,
            replacements: { searchContent: query.content },
            include: [{
                model: User,
                attributes: ['username', 'name', 'avatar_url']
            }],
            limit: options.limit || 20,
            offset: options.offset || 0,
            order: [['created_at', 'DESC']]
        })
    }
}
```

## XSS Prevention

### Content Security Policy

```javascript
// csp-middleware.js
const helmet = require('helmet')

function setupCSP(app) {
    app.use(helmet.contentSecurityPolicy({
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: [
                "'self'", 
                "'unsafe-inline'", // For styled-components, consider using nonce
                "https://fonts.googleapis.com"
            ],
            fontSrc: [
                "'self'", 
                "https://fonts.gstatic.com"
            ],
            imgSrc: [
                "'self'", 
                "data:", 
                "https:", 
                "blob:" // For uploaded images
            ],
            scriptSrc: [
                "'self'",
                // Add nonce for inline scripts
                (req, res) => `'nonce-${res.locals.nonce}'`
            ],
            connectSrc: [
                "'self'",
                "https://api.yourdomain.com",
                "wss://api.yourdomain.com" // WebSocket connections
            ],
            mediaSrc: ["'self'", "https:", "blob:"],
            objectSrc: ["'none'"],
            baseUri: ["'self'"],
            formAction: ["'self'"],
            frameAncestors: ["'none'"],
            upgradeInsecureRequests: []
        }
    }))
}
```

### Output Encoding

```typescript
// Frontend XSS prevention
import DOMPurify from 'dompurify'

// Safe HTML rendering component
interface SafeHTMLProps {
    content: string
    allowedTags?: string[]
    allowedAttributes?: string[]
}

export function SafeHTML({ content, allowedTags, allowedAttributes }: SafeHTMLProps) {
    const sanitizedContent = DOMPurify.sanitize(content, {
        ALLOWED_TAGS: allowedTags || ['p', 'br', 'strong', 'em', 'u', 'a'],
        ALLOWED_ATTR: allowedAttributes || ['href', 'target'],
        ALLOW_DATA_ATTR: false,
        ALLOW_UNKNOWN_PROTOCOLS: false
    })
    
    return <div dangerouslySetInnerHTML={{ __html: sanitizedContent }} />
}

// Safe URL validation
export function isSafeURL(url: string): boolean {
    try {
        const parsedURL = new URL(url)
        return ['http:', 'https:'].includes(parsedURL.protocol)
    } catch {
        return false
    }
}

// Escape user input for display
export function escapeHTML(text: string): string {
    const div = document.createElement('div')
    div.textContent = text
    return div.innerHTML
}
```

## CSRF Protection

### Backend CSRF Implementation

```javascript
// csrf-protection.js
const csrf = require('csurf')
const cookieParser = require('cookie-parser')

function setupCSRF(app) {
    app.use(cookieParser())
    
    // CSRF protection for state-changing operations
    const csrfProtection = csrf({ 
        cookie: {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict'
        }
    })
    
    // Apply CSRF protection to all POST, PUT, DELETE routes
    app.use(/^(?!\/api\/auth\/login|\/api\/auth\/register).*/, csrfProtection)
    
    // Provide CSRF token to frontend
    app.get('/api/csrf-token', (req, res) => {
        res.json({ csrfToken: req.csrfToken() })
    })
    
    // Error handling for CSRF
    app.use((err, req, res, next) => {
        if (err.code === 'EBADCSRFTOKEN') {
            return res.status(403).json({ error: 'Invalid CSRF token' })
        }
        next(err)
    })
}
```

### Frontend CSRF Token Handling

```typescript
// csrf-utils.ts
class CSRFTokenManager {
    private static token: string | null = null
    
    static async getToken(): Promise<string> {
        if (!this.token) {
            const response = await fetch('/api/csrf-token', {
                credentials: 'same-origin'
            })
            const data = await response.json()
            this.token = data.csrfToken
        }
        return this.token
    }
    
    static async makeRequest(url: string, options: RequestInit = {}): Promise<Response> {
        const token = await this.getToken()
        
        return fetch(url, {
            ...options,
            headers: {
                ...options.headers,
                'X-CSRF-Token': token
            },
            credentials: 'same-origin'
        })
    }
    
    static clearToken() {
        this.token = null
    }
}

// Usage in API calls
export async function createPost(postData: any) {
    return await CSRFTokenManager.makeRequest('/api/posts', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(postData)
    })
}
```

## Rate Limiting

### API Rate Limiting

```javascript
// rate-limiting.js
const rateLimit = require('express-rate-limit')
const RedisStore = require('rate-limit-redis')
const Redis = require('ioredis')

const redis = new Redis(process.env.REDIS_URL)

// Different rate limits for different endpoints
const createRateLimiter = (windowMs, max, message) => {
    return rateLimit({
        store: new RedisStore({
            sendCommand: (...args) => redis.call(...args)
        }),
        windowMs,
        max,
        message: { error: message },
        standardHeaders: true,
        legacyHeaders: false,
        keyGenerator: (req) => {
            // Use IP + user ID if authenticated
            return req.user ? `${req.ip}:${req.user.id}` : req.ip
        }
    })
}

// Apply different limits
const generalLimiter = createRateLimiter(
    15 * 60 * 1000, // 15 minutes
    100, // requests
    'Too many requests from this IP, please try again later'
)

const authLimiter = createRateLimiter(
    15 * 60 * 1000, // 15 minutes
    5, // attempts
    'Too many authentication attempts, please try again later'
)

const postCreationLimiter = createRateLimiter(
    60 * 60 * 1000, // 1 hour
    20, // posts
    'Post creation limit exceeded, please try again later'
)

module.exports = {
    generalLimiter,
    authLimiter,
    postCreationLimiter
}
```

### Advanced Rate Limiting

```javascript
// adaptive-rate-limiting.js
class AdaptiveRateLimiter {
    constructor(redis) {
        this.redis = redis
        this.baseLimits = {
            posts: { window: 3600, limit: 20 },
            comments: { window: 3600, limit: 100 },
            likes: { window: 3600, limit: 1000 }
        }
    }
    
    async checkLimit(userId, action, trustScore = 0.5) {
        const baseConfig = this.baseLimits[action]
        if (!baseConfig) return true
        
        // Adjust limits based on user trust score
        const adjustedLimit = Math.floor(baseConfig.limit * (0.5 + trustScore))
        
        const key = `rate_limit:${userId}:${action}`
        const current = await this.redis.incr(key)
        
        if (current === 1) {
            await this.redis.expire(key, baseConfig.window)
        }
        
        if (current > adjustedLimit) {
            // Log suspicious activity
            console.warn(`Rate limit exceeded for user ${userId}, action ${action}`)
            return false
        }
        
        return true
    }
    
    async calculateTrustScore(userId) {
        // Calculate based on account age, verification, previous behavior
        const user = await User.findById(userId)
        const accountAge = (Date.now() - user.created_at) / (1000 * 60 * 60 * 24) // days
        
        let score = 0.1 // base score
        
        if (accountAge > 30) score += 0.2
        if (user.is_verified) score += 0.3
        if (user.followers_count > 100) score += 0.2
        
        // Check for recent violations
        const violations = await this.getRecentViolations(userId)
        score -= violations * 0.1
        
        return Math.max(0, Math.min(1, score))
    }
}
```

## File Upload Security

### Secure File Handling

```javascript
// secure-upload.js
const multer = require('multer')
const path = require('path')
const crypto = require('crypto')
const sharp = require('sharp')

// Allowed file types
const ALLOWED_IMAGE_TYPES = [
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/gif',
    'image/webp'
]

const ALLOWED_VIDEO_TYPES = [
    'video/mp4',
    'video/webm',
    'video/ogg'
]

// File size limits (in bytes)
const MAX_IMAGE_SIZE = 10 * 1024 * 1024 // 10MB
const MAX_VIDEO_SIZE = 50 * 1024 * 1024 // 50MB

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/temp/')
    },
    filename: (req, file, cb) => {
        const uniqueId = crypto.randomUUID()
        const extension = path.extname(file.originalname).toLowerCase()
        cb(null, `${uniqueId}${extension}`)
    }
})

const fileFilter = (req, file, cb) => {
    const isImage = ALLOWED_IMAGE_TYPES.includes(file.mimetype)
    const isVideo = ALLOWED_VIDEO_TYPES.includes(file.mimetype)
    
    if (!isImage && !isVideo) {
        return cb(new Error('Invalid file type'), false)
    }
    
    cb(null, true)
}

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: MAX_VIDEO_SIZE // Use largest limit, check specifically in handler
    }
})

// Process uploaded files
async function processUploadedFile(file, userId) {
    const isImage = ALLOWED_IMAGE_TYPES.includes(file.mimetype)
    const isVideo = ALLOWED_VIDEO_TYPES.includes(file.mimetype)
    
    // Validate file size based on type
    if (isImage && file.size > MAX_IMAGE_SIZE) {
        throw new Error('Image file too large')
    }
    if (isVideo && file.size > MAX_VIDEO_SIZE) {
        throw new Error('Video file too large')
    }
    
    // Generate secure file name
    const fileId = crypto.randomUUID()
    const extension = path.extname(file.originalname).toLowerCase()
    const secureFileName = `${fileId}${extension}`
    const finalPath = `uploads/${userId}/${secureFileName}`
    
    if (isImage) {
        // Process image with sharp (removes EXIF data, resizes if needed)
        await sharp(file.path)
            .resize(2000, 2000, { 
                fit: 'inside', 
                withoutEnlargement: true 
            })
            .jpeg({ quality: 85 })
            .toFile(finalPath)
            
        // Create thumbnail
        await sharp(file.path)
            .resize(300, 300, { 
                fit: 'cover' 
            })
            .jpeg({ quality: 80 })
            .toFile(`uploads/${userId}/thumb_${secureFileName}`)
    } else {
        // Move video file (consider using ffmpeg for processing)
        await fs.move(file.path, finalPath)
    }
    
    // Delete temporary file
    await fs.unlink(file.path)
    
    return {
        filename: secureFileName,
        path: finalPath,
        mimetype: file.mimetype,
        size: file.size,
        thumbnail: isImage ? `uploads/${userId}/thumb_${secureFileName}` : null
    }
}
```

### Virus Scanning

```javascript
// virus-scanning.js
const NodeClam = require('clamscan')

class VirusScanner {
    constructor() {
        this.clamscan = null
        this.initialize()
    }
    
    async initialize() {
        try {
            this.clamscan = await new NodeClam().init({
                removeInfected: false,
                quarantineInfected: false,
                scanLog: null,
                debugMode: false,
                fileList: null,
                scanRecursively: true,
                clamdscan: {
                    socket: '/var/run/clamd.scan/clamd.sock',
                    host: 'localhost',
                    port: 3310,
                }
            })
        } catch (error) {
            console.error('Failed to initialize virus scanner:', error)
        }
    }
    
    async scanFile(filePath) {
        if (!this.clamscan) {
            console.warn('Virus scanner not available')
            return { isInfected: false, viruses: [] }
        }
        
        try {
            const result = await this.clamscan.scanFile(filePath)
            
            if (result.isInfected) {
                console.warn(`Infected file detected: ${filePath}`, result.viruses)
                // Delete infected file
                await fs.unlink(filePath)
            }
            
            return result
        } catch (error) {
            console.error('Virus scan failed:', error)
            return { isInfected: false, viruses: [] }
        }
    }
}

const virusScanner = new VirusScanner()

// Use in upload handler
async function handleFileUpload(req, res) {
    try {
        const file = req.file
        
        // Scan for viruses
        const scanResult = await virusScanner.scanFile(file.path)
        if (scanResult.isInfected) {
            return res.status(400).json({ error: 'File failed security scan' })
        }
        
        // Process file if clean
        const processedFile = await processUploadedFile(file, req.user.id)
        res.json({ file: processedFile })
        
    } catch (error) {
        console.error('Upload error:', error)
        res.status(500).json({ error: 'Upload failed' })
    }
}
```

## Privacy & Data Protection

### GDPR Compliance

```javascript
// privacy-manager.js
class PrivacyManager {
    async exportUserData(userId) {
        const userData = {
            profile: await User.findById(userId),
            posts: await Post.find({ author_id: userId }),
            comments: await Comment.find({ author_id: userId }),
            likes: await PostLike.find({ user_id: userId }),
            messages: await Message.find({ 
                $or: [{ sender_id: userId }, { recipient_id: userId }]
            }),
            follows: await Follow.find({
                $or: [{ follower_id: userId }, { following_id: userId }]
            })
        }
        
        // Remove sensitive data
        delete userData.profile.password_hash
        delete userData.profile.email_verification_token
        
        return userData
    }
    
    async deleteUserData(userId) {
        // Instead of hard delete, anonymize data to preserve content integrity
        await User.findByIdAndUpdate(userId, {
            username: `deleted_user_${userId.slice(-8)}`,
            email: `deleted_${Date.now()}@example.com`,
            name: 'Deleted User',
            bio: null,
            avatar_url: null,
            is_deleted: true,
            deleted_at: new Date()
        })
        
        // Update posts to show as deleted user
        await Post.updateMany(
            { author_id: userId },
            { author_display_name: 'Deleted User' }
        )
        
        // Remove personal data from messages
        await Message.updateMany(
            { sender_id: userId },
            { sender_display_name: 'Deleted User' }
        )
        
        // Delete personal files
        const userUploadDir = `uploads/${userId}`
        await fs.remove(userUploadDir)
    }
    
    async anonymizeOldData() {
        // Anonymize data from deleted accounts older than required retention period
        const cutoffDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // 30 days
        
        const expiredUsers = await User.find({
            is_deleted: true,
            deleted_at: { $lt: cutoffDate }
        })
        
        for (const user of expiredUsers) {
            await this.permanentlyDeleteUser(user.id)
        }
    }
}
```

### Data Encryption

```javascript
// encryption-utils.js
const crypto = require('crypto')

class DataEncryption {
    constructor() {
        this.algorithm = 'aes-256-gcm'
        this.key = Buffer.from(process.env.ENCRYPTION_KEY, 'base64')
    }
    
    encrypt(text) {
        const iv = crypto.randomBytes(16)
        const cipher = crypto.createCipher(this.algorithm, this.key, iv)
        
        let encrypted = cipher.update(text, 'utf8', 'hex')
        encrypted += cipher.final('hex')
        
        const authTag = cipher.getAuthTag()
        
        return {
            iv: iv.toString('hex'),
            authTag: authTag.toString('hex'),
            data: encrypted
        }
    }
    
    decrypt(encryptedData) {
        const decipher = crypto.createDecipher(
            this.algorithm, 
            this.key,
            Buffer.from(encryptedData.iv, 'hex')
        )
        
        decipher.setAuthTag(Buffer.from(encryptedData.authTag, 'hex'))
        
        let decrypted = decipher.update(encryptedData.data, 'hex', 'utf8')
        decrypted += decipher.final('utf8')
        
        return decrypted
    }
    
    // Hash sensitive data (one-way)
    hash(data, salt = null) {
        const actualSalt = salt || crypto.randomBytes(16).toString('hex')
        const hash = crypto.pbkdf2Sync(data, actualSalt, 10000, 64, 'sha512')
        return {
            salt: actualSalt,
            hash: hash.toString('hex')
        }
    }
}

// Usage for sensitive data
const encryption = new DataEncryption()

// Encrypt email addresses for additional privacy
function encryptEmail(email) {
    return encryption.encrypt(email)
}

// Store phone numbers securely
function hashPhoneNumber(phone) {
    return encryption.hash(phone)
}
```

## Session Security

### Secure Session Configuration

```javascript
// session-config.js
const session = require('express-session')
const RedisStore = require('connect-redis')(session)
const Redis = require('ioredis')

const redis = new Redis(process.env.REDIS_URL)

const sessionConfig = {
    store: new RedisStore({ client: redis }),
    secret: process.env.SESSION_SECRET,
    name: 'sessionId', // Don't use default name
    resave: false,
    saveUninitialized: false,
    rolling: true, // Reset expiry on activity
    cookie: {
        secure: process.env.NODE_ENV === 'production', // HTTPS only in production
        httpOnly: true, // Prevent XSS access to cookies
        maxAge: 30 * 60 * 1000, // 30 minutes
        sameSite: 'strict' // CSRF protection
    }
}

// Session cleanup
async function cleanupExpiredSessions() {
    const keys = await redis.keys('sess:*')
    for (const key of keys) {
        const ttl = await redis.ttl(key)
        if (ttl === -1) { // No expiry set
            await redis.del(key)
        }
    }
}

// Run cleanup periodically
setInterval(cleanupExpiredSessions, 60 * 60 * 1000) // Every hour
```

## Audit Logging

### Security Event Logging

```javascript
// audit-logger.js
const winston = require('winston')

const auditLogger = winston.createLogger({
    level: 'info',
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
    ),
    transports: [
        new winston.transports.File({ 
            filename: 'logs/security-audit.log',
            maxsize: 10 * 1024 * 1024, // 10MB
            maxFiles: 5
        }),
        new winston.transports.Console({
            format: winston.format.simple()
        })
    ]
})

class AuditLogger {
    static logAuthEvent(event, userId, ip, userAgent, success = true, details = {}) {
        auditLogger.info('AUTH_EVENT', {
            event,
            userId,
            ip,
            userAgent,
            success,
            details,
            timestamp: new Date().toISOString()
        })
    }
    
    static logDataAccess(action, userId, resourceType, resourceId, ip) {
        auditLogger.info('DATA_ACCESS', {
            action,
            userId,
            resourceType,
            resourceId,
            ip,
            timestamp: new Date().toISOString()
        })
    }
    
    static logSecurityViolation(violation, userId, ip, details = {}) {
        auditLogger.warn('SECURITY_VIOLATION', {
            violation,
            userId,
            ip,
            details,
            timestamp: new Date().toISOString()
        })
    }
    
    static logConfigChange(change, userId, oldValue, newValue) {
        auditLogger.info('CONFIG_CHANGE', {
            change,
            userId,
            oldValue,
            newValue,
            timestamp: new Date().toISOString()
        })
    }
}

// Usage in middleware
function auditMiddleware(req, res, next) {
    res.on('finish', () => {
        if (req.user) {
            AuditLogger.logDataAccess(
                req.method,
                req.user.id,
                'api',
                req.originalUrl,
                req.ip
            )
        }
    })
    next()
}
```

## Monitoring & Alerts

### Security Monitoring

```javascript
// security-monitor.js
class SecurityMonitor {
    constructor(alertManager) {
        this.alertManager = alertManager
        this.suspiciousPatterns = new Map()
    }
    
    async detectSuspiciousActivity(userId, action, metadata = {}) {
        const key = `${userId}:${action}`
        const now = Date.now()
        
        if (!this.suspiciousPatterns.has(key)) {
            this.suspiciousPatterns.set(key, [])
        }
        
        const events = this.suspiciousPatterns.get(key)
        events.push({ timestamp: now, metadata })
        
        // Keep only events from last hour
        const oneHourAgo = now - 60 * 60 * 1000
        const recentEvents = events.filter(event => event.timestamp > oneHourAgo)
        this.suspiciousPatterns.set(key, recentEvents)
        
        // Check for suspicious patterns
        await this.analyzePattern(userId, action, recentEvents)
    }
    
    async analyzePattern(userId, action, events) {
        // Rapid requests
        if (events.length > 100) {
            await this.alertManager.sendAlert('RAPID_REQUESTS', {
                userId,
                action,
                count: events.length,
                timeframe: '1 hour'
            })
        }
        
        // Multiple IP addresses
        const uniqueIPs = new Set(events.map(e => e.metadata.ip))
        if (uniqueIPs.size > 5) {
            await this.alertManager.sendAlert('MULTIPLE_IPS', {
                userId,
                action,
                ipCount: uniqueIPs.size,
                ips: Array.from(uniqueIPs)
            })
        }
        
        // Failed authentication attempts
        if (action === 'login_failed' && events.length > 5) {
            await this.alertManager.sendAlert('BRUTE_FORCE_ATTEMPT', {
                userId,
                attempts: events.length,
                ips: Array.from(uniqueIPs)
            })
            
            // Temporarily block IP
            await this.blockIP(events[0].metadata.ip, 60 * 60 * 1000) // 1 hour
        }
    }
    
    async blockIP(ip, duration) {
        await redis.setex(`blocked_ip:${ip}`, duration / 1000, 'true')
        console.log(`Blocked IP ${ip} for ${duration}ms`)
    }
}

// Alert manager
class AlertManager {
    async sendAlert(type, data) {
        // Send to logging system
        auditLogger.error('SECURITY_ALERT', { type, data })
        
        // Send email notification for critical alerts
        if (['BRUTE_FORCE_ATTEMPT', 'DATA_BREACH_SUSPECTED'].includes(type)) {
            await this.sendEmailAlert(type, data)
        }
        
        // Send to monitoring service (e.g., Datadog, New Relic)
        await this.sendToMonitoring(type, data)
    }
    
    async sendEmailAlert(type, data) {
        // Implementation depends on your email service
        console.log(`EMAIL ALERT: ${type}`, data)
    }
    
    async sendToMonitoring(type, data) {
        // Implementation depends on your monitoring service
        console.log(`MONITORING ALERT: ${type}`, data)
    }
}
```

## Security Deployment

### Production Security Checklist

```yaml
# security-checklist.yml
environment:
  - name: "HTTPS Enabled"
    check: "All traffic redirected to HTTPS"
    status: "required"
  
  - name: "Security Headers"
    check: "HSTS, CSP, X-Frame-Options configured"
    status: "required"
  
  - name: "Secrets Management"
    check: "No secrets in environment variables or code"
    status: "required"

database:
  - name: "SSL Connections"
    check: "Database connections use SSL/TLS"
    status: "required"
  
  - name: "Access Control"
    check: "Database users have minimal required permissions"
    status: "required"
  
  - name: "Backup Encryption"
    check: "Database backups are encrypted"
    status: "required"

monitoring:
  - name: "Security Logging"
    check: "All security events logged and monitored"
    status: "required"
  
  - name: "Anomaly Detection"
    check: "Automated anomaly detection configured"
    status: "recommended"
  
  - name: "Incident Response"
    check: "Security incident response plan documented"
    status: "required"
```

### Automated Security Testing

```javascript
// security-tests.js
const request = require('supertest')
const app = require('../app')

describe('Security Tests', () => {
    test('should reject requests without CSRF token', async () => {
        const response = await request(app)
            .post('/api/posts')
            .send({ content: 'Test post' })
            .expect(403)
        
        expect(response.body.error).toContain('CSRF')
    })
    
    test('should sanitize XSS attempts', async () => {
        const maliciousContent = '<script>alert("xss")</script>'
        const response = await request(app)
            .post('/api/posts')
            .send({ content: maliciousContent })
            .set('X-CSRF-Token', 'valid-token')
            .expect(201)
        
        expect(response.body.content).not.toContain('<script>')
    })
    
    test('should prevent SQL injection', async () => {
        const maliciousQuery = "'; DROP TABLE users; --"
        const response = await request(app)
            .get(`/api/search?q=${maliciousQuery}`)
            .expect(200)
        
        // Should not affect database structure
        const userCount = await User.count()
        expect(userCount).toBeGreaterThan(0)
    })
    
    test('should enforce rate limits', async () => {
        const requests = Array(10).fill().map(() =>
            request(app).post('/api/posts').send({ content: 'spam' })
        )
        
        const responses = await Promise.all(requests)
        const rateLimitedResponses = responses.filter(r => r.status === 429)
        expect(rateLimitedResponses.length).toBeGreaterThan(0)
    })
})
```

## Next Steps

- **[Deployment Guide](./Deployment.md)** - Deploy your secure application
- **[Troubleshooting](./Troubleshooting.md)** - Security-related troubleshooting
- **[Customization Guide](./Customization.md)** - Secure customization practices