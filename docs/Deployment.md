# Deployment Guide

This guide covers deploying your DGRE-based social network to production, including server setup, containerization, cloud deployment, and monitoring.

## Pre-Deployment Checklist

### Environment Configuration

```bash
# Production environment variables
NODE_ENV=production

# Database
DATABASE_URL=postgresql://user:password@host:port/database
DATABASE_SSL=true
DATABASE_POOL_SIZE=20

# Authentication
JWT_ACCESS_SECRET=your-super-secure-access-secret-here
JWT_REFRESH_SECRET=your-super-secure-refresh-secret-here
SESSION_SECRET=your-super-secure-session-secret-here

# Security
ENCRYPTION_KEY=base64-encoded-32-byte-key
CSRF_SECRET=your-csrf-secret-here

# File Storage
UPLOAD_DIR=/app/uploads
MEDIA_CDN_URL=https://cdn.yourdomain.com

# External Services
REDIS_URL=redis://localhost:6379
SMTP_HOST=smtp.yourdomain.com
SMTP_USER=noreply@yourdomain.com
SMTP_PASS=your-email-password

# Monitoring
SENTRY_DSN=https://your-sentry-dsn
DATADOG_API_KEY=your-datadog-key

# Application
PORT=3000
HOST=0.0.0.0
DOMAIN=yourdomain.com
```

### Security Hardening

```javascript
// production-security.js
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')

function configureProductionSecurity(app) {
    // Security headers
    app.use(helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
                fontSrc: ["'self'", "https://fonts.gstatic.com"],
                imgSrc: ["'self'", "data:", "https:", "blob:"],
                scriptSrc: ["'self'"],
                connectSrc: ["'self'", "https://api.yourdomain.com"],
                mediaSrc: ["'self'", "https:"],
                objectSrc: ["'none'"],
                baseUri: ["'self'"],
                formAction: ["'self'"],
                frameAncestors: ["'none'"],
                upgradeInsecureRequests: []
            }
        },
        hsts: {
            maxAge: 31536000,
            includeSubDomains: true,
            preload: true
        }
    }))
    
    // Rate limiting
    const limiter = rateLimit({
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 100, // limit each IP to 100 requests per windowMs
        message: 'Too many requests from this IP',
        standardHeaders: true,
        legacyHeaders: false
    })
    app.use(limiter)
    
    // Trust proxy (if behind reverse proxy)
    app.set('trust proxy', 1)
}
```

## Docker Deployment

### Multi-stage Dockerfile

```dockerfile
# Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY client/package*.json ./client/
COPY server/package*.json ./server/

# Install dependencies
RUN npm ci --only=production && \
    cd client && npm ci --only=production && \
    cd ../server && npm ci --only=production

# Copy source code
COPY . .

# Build application
RUN npm run build

# Production stage
FROM node:18-alpine AS production

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodeuser -u 1001

WORKDIR /app

# Copy built application
COPY --from=builder --chown=nodeuser:nodejs /app/dist ./dist
COPY --from=builder --chown=nodeuser:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nodeuser:nodejs /app/package*.json ./

# Create uploads directory
RUN mkdir -p /app/uploads && \
    chown nodeuser:nodejs /app/uploads

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:$PORT/health || exit 1

# Switch to non-root user
USER nodeuser

EXPOSE 3000

CMD ["npm", "start"]
```

### Docker Compose for Development

```yaml
# docker-compose.yml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://postgres:password@postgres:5432/social_network
      - REDIS_URL=redis://redis:6379
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    volumes:
      - uploads:/app/uploads
    restart: unless-stopped

  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=social_network
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    command: redis-server --appendonly yes
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 3s
      retries: 5
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/ssl/private
      - uploads:/var/www/uploads
    depends_on:
      - app
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
  uploads:
```

### Production Docker Compose

```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  app:
    build: .
    deploy:
      replicas: 3
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M
      restart_policy:
        condition: on-failure
        delay: 5s
        max_attempts: 3
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
    networks:
      - app-network
    volumes:
      - /var/uploads:/app/uploads
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.prod.conf:/etc/nginx/nginx.conf
      - /etc/letsencrypt:/etc/letsencrypt
      - /var/uploads:/var/www/uploads
    networks:
      - app-network
    depends_on:
      - app

networks:
  app-network:
    driver: overlay
```

## Server Configuration

### Nginx Configuration

```nginx
# nginx.conf
events {
    worker_connections 1024;
}

http {
    upstream app {
        server app:3000;
        # Add more servers for load balancing
        # server app2:3000;
        # server app3:3000;
    }
    
    # Rate limiting
    limit_req_zone $binary_remote_addr zone=general:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=auth:10m rate=5r/m;
    
    # SSL Configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    
    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
    
    server {
        listen 80;
        server_name yourdomain.com www.yourdomain.com;
        return 301 https://$server_name$request_uri;
    }
    
    server {
        listen 443 ssl http2;
        server_name yourdomain.com www.yourdomain.com;
        
        # SSL certificates
        ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
        
        # Security headers
        add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
        add_header X-Frame-Options DENY always;
        add_header X-Content-Type-Options nosniff always;
        add_header Referrer-Policy strict-origin-when-cross-origin always;
        
        # Static file serving
        location /uploads {
            alias /var/www/uploads;
            expires 1y;
            add_header Cache-Control "public, immutable";
            
            # Security for uploaded files
            location ~* \.(php|php5|pl|py|js|jsp|asp|sh|cgi)$ {
                deny all;
            }
        }
        
        # API routes with rate limiting
        location /api/auth {
            limit_req zone=auth burst=5 nodelay;
            proxy_pass http://app;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
        }
        
        location /api {
            limit_req zone=general burst=20 nodelay;
            proxy_pass http://app;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
        }
        
        # WebSocket support
        location /ws {
            proxy_pass http://app;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "Upgrade";
            proxy_set_header Host $host;
        }
        
        # Frontend static files
        location / {
            proxy_pass http://app;
            proxy_http_version 1.1;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            
            # Caching for static assets
            location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
                expires 1y;
                add_header Cache-Control "public, immutable";
            }
        }
    }
}
```

## Cloud Deployment

### AWS Deployment with ECS

```json
// ecs-task-definition.json
{
    "family": "social-network",
    "networkMode": "awsvpc",
    "requiresCompatibilities": ["FARGATE"],
    "cpu": "512",
    "memory": "1024",
    "executionRoleArn": "arn:aws:iam::account:role/ecsTaskExecutionRole",
    "taskRoleArn": "arn:aws:iam::account:role/ecsTaskRole",
    "containerDefinitions": [
        {
            "name": "app",
            "image": "your-account.dkr.ecr.region.amazonaws.com/social-network:latest",
            "portMappings": [
                {
                    "containerPort": 3000,
                    "protocol": "tcp"
                }
            ],
            "environment": [
                {
                    "name": "NODE_ENV",
                    "value": "production"
                }
            ],
            "secrets": [
                {
                    "name": "DATABASE_URL",
                    "valueFrom": "arn:aws:secretsmanager:region:account:secret:social-network/database-url"
                },
                {
                    "name": "JWT_SECRET",
                    "valueFrom": "arn:aws:secretsmanager:region:account:secret:social-network/jwt-secret"
                }
            ],
            "logConfiguration": {
                "logDriver": "awslogs",
                "options": {
                    "awslogs-group": "/ecs/social-network",
                    "awslogs-region": "us-east-1",
                    "awslogs-stream-prefix": "ecs"
                }
            },
            "healthCheck": {
                "command": ["CMD-SHELL", "curl -f http://localhost:3000/health || exit 1"],
                "interval": 30,
                "timeout": 5,
                "retries": 3,
                "startPeriod": 60
            }
        }
    ]
}
```

### CloudFormation Template

```yaml
# infrastructure.yml
AWSTemplateFormatVersion: '2010-09-09'
Description: 'Social Network Infrastructure'

Parameters:
  Environment:
    Type: String
    Default: production
  
  DomainName:
    Type: String
    Description: Domain name for the application

Resources:
  # VPC
  VPC:
    Type: AWS::EC2::VPC
    Properties:
      CidrBlock: 10.0.0.0/16
      EnableDnsHostnames: true
      EnableDnsSupport: true
      Tags:
        - Key: Name
          Value: !Sub "${Environment}-vpc"

  # Public Subnets
  PublicSubnet1:
    Type: AWS::EC2::Subnet
    Properties:
      VpcId: !Ref VPC
      AvailabilityZone: !Select [0, !GetAZs '']
      CidrBlock: 10.0.1.0/24
      MapPublicIpOnLaunch: true

  PublicSubnet2:
    Type: AWS::EC2::Subnet
    Properties:
      VpcId: !Ref VPC
      AvailabilityZone: !Select [1, !GetAZs '']
      CidrBlock: 10.0.2.0/24
      MapPublicIpOnLaunch: true

  # Private Subnets
  PrivateSubnet1:
    Type: AWS::EC2::Subnet
    Properties:
      VpcId: !Ref VPC
      AvailabilityZone: !Select [0, !GetAZs '']
      CidrBlock: 10.0.3.0/24

  PrivateSubnet2:
    Type: AWS::EC2::Subnet
    Properties:
      VpcId: !Ref VPC
      AvailabilityZone: !Select [1, !GetAZs '']
      CidrBlock: 10.0.4.0/24

  # RDS Database
  DatabaseSubnetGroup:
    Type: AWS::RDS::DBSubnetGroup
    Properties:
      DBSubnetGroupDescription: Subnet group for RDS database
      SubnetIds:
        - !Ref PrivateSubnet1
        - !Ref PrivateSubnet2

  Database:
    Type: AWS::RDS::DBInstance
    Properties:
      DBInstanceIdentifier: !Sub "${Environment}-social-network-db"
      DBInstanceClass: db.t3.micro
      Engine: postgres
      EngineVersion: '15.4'
      AllocatedStorage: 20
      StorageType: gp2
      StorageEncrypted: true
      DatabaseName: social_network
      MasterUsername: postgres
      MasterUserPassword: !Ref DatabasePassword
      VPCSecurityGroups:
        - !Ref DatabaseSecurityGroup
      DBSubnetGroupName: !Ref DatabaseSubnetGroup
      BackupRetentionPeriod: 7
      MultiAZ: false
      DeletionProtection: true

  # ECS Cluster
  ECSCluster:
    Type: AWS::ECS::Cluster
    Properties:
      ClusterName: !Sub "${Environment}-cluster"
      CapacityProviders:
        - FARGATE
        - FARGATE_SPOT

  # Application Load Balancer
  LoadBalancer:
    Type: AWS::ElasticLoadBalancingV2::LoadBalancer
    Properties:
      Name: !Sub "${Environment}-alb"
      Scheme: internet-facing
      Type: application
      Subnets:
        - !Ref PublicSubnet1
        - !Ref PublicSubnet2
      SecurityGroups:
        - !Ref LoadBalancerSecurityGroup

  # Security Groups
  LoadBalancerSecurityGroup:
    Type: AWS::EC2::SecurityGroup
    Properties:
      GroupDescription: Security group for load balancer
      VpcId: !Ref VPC
      SecurityGroupIngress:
        - IpProtocol: tcp
          FromPort: 80
          ToPort: 80
          CidrIp: 0.0.0.0/0
        - IpProtocol: tcp
          FromPort: 443
          ToPort: 443
          CidrIp: 0.0.0.0/0

  AppSecurityGroup:
    Type: AWS::EC2::SecurityGroup
    Properties:
      GroupDescription: Security group for application
      VpcId: !Ref VPC
      SecurityGroupIngress:
        - IpProtocol: tcp
          FromPort: 3000
          ToPort: 3000
          SourceSecurityGroupId: !Ref LoadBalancerSecurityGroup

  DatabaseSecurityGroup:
    Type: AWS::EC2::SecurityGroup
    Properties:
      GroupDescription: Security group for database
      VpcId: !Ref VPC
      SecurityGroupIngress:
        - IpProtocol: tcp
          FromPort: 5432
          ToPort: 5432
          SourceSecurityGroupId: !Ref AppSecurityGroup

Parameters:
  DatabasePassword:
    Type: String
    NoEcho: true
    Description: Password for the database
```

### Deployment Script

```bash
#!/bin/bash
# deploy.sh

set -e

ENVIRONMENT=${1:-production}
AWS_REGION=${2:-us-east-1}
IMAGE_TAG=${3:-latest}

echo "Deploying to $ENVIRONMENT environment..."

# Build and push Docker image
echo "Building Docker image..."
docker build -t social-network:$IMAGE_TAG .

# Tag for ECR
AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
ECR_REPO="$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/social-network"

docker tag social-network:$IMAGE_TAG $ECR_REPO:$IMAGE_TAG

# Login to ECR
aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $ECR_REPO

# Push image
echo "Pushing image to ECR..."
docker push $ECR_REPO:$IMAGE_TAG

# Update ECS service
echo "Updating ECS service..."
aws ecs update-service \
    --region $AWS_REGION \
    --cluster "$ENVIRONMENT-cluster" \
    --service "social-network-service" \
    --force-new-deployment

# Wait for deployment to complete
echo "Waiting for deployment to complete..."
aws ecs wait services-stable \
    --region $AWS_REGION \
    --cluster "$ENVIRONMENT-cluster" \
    --services "social-network-service"

echo "Deployment completed successfully!"

# Run health check
echo "Running health check..."
LOAD_BALANCER_DNS=$(aws elbv2 describe-load-balancers \
    --region $AWS_REGION \
    --names "$ENVIRONMENT-alb" \
    --query 'LoadBalancers[0].DNSName' \
    --output text)

if curl -f "http://$LOAD_BALANCER_DNS/health"; then
    echo "Health check passed!"
else
    echo "Health check failed!"
    exit 1
fi
```

## Database Migration in Production

### Zero-Downtime Migration Strategy

```javascript
// migration-runner.js
const { Pool } = require('pg')
const fs = require('fs').promises

class ProductionMigrator {
    constructor(databaseUrl) {
        this.pool = new Pool({ 
            connectionString: databaseUrl,
            ssl: { rejectUnauthorized: false }
        })
    }
    
    async runMigrations() {
        const client = await this.pool.connect()
        
        try {
            // Create migrations table if not exists
            await client.query(`
                CREATE TABLE IF NOT EXISTS schema_migrations (
                    version VARCHAR(255) PRIMARY KEY,
                    applied_at TIMESTAMP DEFAULT NOW()
                )
            `)
            
            // Get applied migrations
            const result = await client.query('SELECT version FROM schema_migrations')
            const appliedMigrations = new Set(result.rows.map(row => row.version))
            
            // Read migration files
            const migrationFiles = await fs.readdir('./migrations')
            const sortedMigrations = migrationFiles
                .filter(file => file.endsWith('.sql'))
                .sort()
            
            for (const file of sortedMigrations) {
                const version = file.replace('.sql', '')
                
                if (appliedMigrations.has(version)) {
                    console.log(`Migration ${version} already applied`)
                    continue
                }
                
                console.log(`Applying migration ${version}...`)
                
                // Read migration content
                const content = await fs.readFile(`./migrations/${file}`, 'utf8')
                
                // Run in transaction
                await client.query('BEGIN')
                try {
                    await client.query(content)
                    await client.query(
                        'INSERT INTO schema_migrations (version) VALUES ($1)',
                        [version]
                    )
                    await client.query('COMMIT')
                    console.log(`Migration ${version} applied successfully`)
                } catch (error) {
                    await client.query('ROLLBACK')
                    throw error
                }
            }
        } finally {
            client.release()
        }
    }
    
    async createBackup() {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
        const backupName = `backup-${timestamp}.sql`
        
        // This would typically use pg_dump
        console.log(`Creating backup: ${backupName}`)
        // Implementation depends on your backup strategy
    }
}

// Usage
async function deployMigrations() {
    const migrator = new ProductionMigrator(process.env.DATABASE_URL)
    
    try {
        // Create backup before migration
        await migrator.createBackup()
        
        // Run migrations
        await migrator.runMigrations()
        
        console.log('All migrations applied successfully')
    } catch (error) {
        console.error('Migration failed:', error)
        process.exit(1)
    }
}

if (require.main === module) {
    deployMigrations()
}
```

## Monitoring & Logging

### Application Monitoring

```javascript
// monitoring.js
const prometheus = require('prom-client')
const express = require('express')

// Create metrics registry
const register = new prometheus.Registry()

// Default metrics
prometheus.collectDefaultMetrics({ register })

// Custom metrics
const httpRequestDuration = new prometheus.Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duration of HTTP requests in seconds',
    labelNames: ['method', 'route', 'status'],
    registers: [register]
})

const activeUsers = new prometheus.Gauge({
    name: 'active_users_total',
    help: 'Number of active users',
    registers: [register]
})

const postCreationRate = new prometheus.Counter({
    name: 'posts_created_total',
    help: 'Total number of posts created',
    labelNames: ['type'],
    registers: [register]
})

// Middleware to track metrics
function metricsMiddleware(req, res, next) {
    const start = Date.now()
    
    res.on('finish', () => {
        const duration = (Date.now() - start) / 1000
        httpRequestDuration
            .labels(req.method, req.route?.path || req.path, res.statusCode)
            .observe(duration)
    })
    
    next()
}

// Update active users periodically
setInterval(async () => {
    try {
        const count = await getActiveUserCount()
        activeUsers.set(count)
    } catch (error) {
        console.error('Failed to update active users metric:', error)
    }
}, 30000) // Every 30 seconds

// Metrics endpoint
app.get('/metrics', async (req, res) => {
    res.set('Content-Type', register.contentType)
    res.end(await register.metrics())
})
```

### Structured Logging

```javascript
// logger.js
const winston = require('winston')
const { ElasticsearchTransport } = require('winston-elasticsearch')

// Create logger
const logger = winston.createLogger({
    level: 'info',
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
    ),
    defaultMeta: { 
        service: 'social-network',
        environment: process.env.NODE_ENV 
    },
    transports: [
        // File transport
        new winston.transports.File({ 
            filename: 'logs/error.log', 
            level: 'error',
            maxsize: 10 * 1024 * 1024, // 10MB
            maxFiles: 5
        }),
        new winston.transports.File({ 
            filename: 'logs/combined.log',
            maxsize: 10 * 1024 * 1024,
            maxFiles: 5
        }),
        
        // Console transport
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.simple()
            )
        }),
        
        // Elasticsearch transport (optional)
        new ElasticsearchTransport({
            level: 'info',
            clientOpts: {
                node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200'
            },
            index: 'social-network-logs'
        })
    ]
})

// Request logging middleware
function requestLogger(req, res, next) {
    const start = Date.now()
    
    res.on('finish', () => {
        const duration = Date.now() - start
        
        logger.info('HTTP Request', {
            method: req.method,
            url: req.originalUrl,
            status: res.statusCode,
            duration,
            userAgent: req.get('User-Agent'),
            ip: req.ip,
            userId: req.user?.id
        })
    })
    
    next()
}

module.exports = { logger, requestLogger }
```

## Health Checks & Monitoring

### Health Check Endpoint

```javascript
// health.js
const { Pool } = require('pg')
const Redis = require('ioredis')

class HealthChecker {
    constructor() {
        this.checks = new Map()
        this.setupChecks()
    }
    
    setupChecks() {
        // Database health check
        this.checks.set('database', async () => {
            const pool = new Pool({ connectionString: process.env.DATABASE_URL })
            try {
                const result = await pool.query('SELECT 1')
                return { status: 'healthy', latency: Date.now() - start }
            } catch (error) {
                return { status: 'unhealthy', error: error.message }
            } finally {
                await pool.end()
            }
        })
        
        // Redis health check
        this.checks.set('redis', async () => {
            const start = Date.now()
            const redis = new Redis(process.env.REDIS_URL)
            try {
                await redis.ping()
                return { status: 'healthy', latency: Date.now() - start }
            } catch (error) {
                return { status: 'unhealthy', error: error.message }
            } finally {
                redis.disconnect()
            }
        })
        
        // File system check
        this.checks.set('filesystem', async () => {
            const start = Date.now()
            const fs = require('fs').promises
            try {
                await fs.access('./uploads', fs.constants.R_OK | fs.constants.W_OK)
                return { status: 'healthy', latency: Date.now() - start }
            } catch (error) {
                return { status: 'unhealthy', error: error.message }
            }
        })
    }
    
    async runCheck(name) {
        const check = this.checks.get(name)
        if (!check) {
            return { status: 'unknown', error: 'Check not found' }
        }
        
        try {
            return await check()
        } catch (error) {
            return { status: 'error', error: error.message }
        }
    }
    
    async runAllChecks() {
        const results = {}
        
        for (const [name] of this.checks) {
            results[name] = await this.runCheck(name)
        }
        
        const allHealthy = Object.values(results).every(result => 
            result.status === 'healthy'
        )
        
        return {
            status: allHealthy ? 'healthy' : 'unhealthy',
            timestamp: new Date().toISOString(),
            checks: results
        }
    }
}

const healthChecker = new HealthChecker()

// Health check endpoints
app.get('/health', async (req, res) => {
    const health = await healthChecker.runAllChecks()
    const statusCode = health.status === 'healthy' ? 200 : 503
    res.status(statusCode).json(health)
})

app.get('/health/:check', async (req, res) => {
    const result = await healthChecker.runCheck(req.params.check)
    const statusCode = result.status === 'healthy' ? 200 : 503
    res.status(statusCode).json(result)
})
```

## Backup & Disaster Recovery

### Automated Backup Strategy

```bash
#!/bin/bash
# backup-script.sh

set -e

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups"
S3_BUCKET="your-backup-bucket"

echo "Starting backup process at $(date)"

# Database backup
echo "Creating database backup..."
pg_dump $DATABASE_URL | gzip > "$BACKUP_DIR/db_backup_$DATE.sql.gz"

# Upload database backup to S3
aws s3 cp "$BACKUP_DIR/db_backup_$DATE.sql.gz" "s3://$S3_BUCKET/database/"

# File uploads backup
echo "Creating uploads backup..."
tar -czf "$BACKUP_DIR/uploads_backup_$DATE.tar.gz" -C /var/uploads .

# Upload files backup to S3
aws s3 cp "$BACKUP_DIR/uploads_backup_$DATE.tar.gz" "s3://$S3_BUCKET/uploads/"

# Clean up local backups (keep last 3 days)
find $BACKUP_DIR -name "*.gz" -mtime +3 -delete

# Clean up S3 backups (keep last 30 days for database, 90 days for uploads)
aws s3api list-objects-v2 --bucket $S3_BUCKET --prefix "database/" \
    --query 'Contents[?LastModified<`'$(date -d '30 days ago' -u +%Y-%m-%dT%H:%M:%S.000Z)'`].Key' \
    --output text | xargs -I {} aws s3 rm "s3://$S3_BUCKET/{}"

echo "Backup completed successfully at $(date)"
```

### Disaster Recovery Plan

```yaml
# disaster-recovery.yml
disaster_recovery:
  rto: 4 hours  # Recovery Time Objective
  rpo: 1 hour   # Recovery Point Objective
  
  backups:
    database:
      frequency: hourly
      retention: 30 days
      location: s3://backup-bucket/database/
      encryption: true
    
    files:
      frequency: daily
      retention: 90 days
      location: s3://backup-bucket/uploads/
      encryption: true
  
  procedures:
    database_restore:
      - "Download latest backup from S3"
      - "Create new RDS instance or repair existing"
      - "Restore from backup file"
      - "Update application configuration"
      - "Run health checks"
    
    application_restore:
      - "Deploy latest container image"
      - "Update load balancer configuration"
      - "Restore file uploads from backup"
      - "Run smoke tests"
      - "Monitor application metrics"
  
  contacts:
    primary: "ops-team@yourdomain.com"
    backup: "cto@yourdomain.com"
    
  escalation:
    level1: "30 minutes - Internal team notification"
    level2: "1 hour - Management notification"
    level3: "2 hours - Customer communication"
```

## Performance Optimization

### Caching Strategy

```javascript
// cache-config.js
const Redis = require('ioredis')

class CacheManager {
    constructor() {
        this.redis = new Redis(process.env.REDIS_URL)
        this.defaultTTL = 3600 // 1 hour
    }
    
    async get(key) {
        try {
            const value = await this.redis.get(key)
            return value ? JSON.parse(value) : null
        } catch (error) {
            console.error('Cache get error:', error)
            return null
        }
    }
    
    async set(key, value, ttl = this.defaultTTL) {
        try {
            await this.redis.setex(key, ttl, JSON.stringify(value))
        } catch (error) {
            console.error('Cache set error:', error)
        }
    }
    
    async del(key) {
        try {
            await this.redis.del(key)
        } catch (error) {
            console.error('Cache delete error:', error)
        }
    }
    
    // Cache middleware
    middleware(ttl = this.defaultTTL) {
        return async (req, res, next) => {
            const key = `cache:${req.method}:${req.originalUrl}`
            const cached = await this.get(key)
            
            if (cached) {
                return res.json(cached)
            }
            
            // Override res.json to cache response
            const originalJson = res.json.bind(res)
            res.json = (data) => {
                this.set(key, data, ttl)
                return originalJson(data)
            }
            
            next()
        }
    }
}

const cache = new CacheManager()

// Use caching middleware
app.get('/api/posts/trending', cache.middleware(1800), getTrendingPosts) // 30 minutes
app.get('/api/users/:id/profile', cache.middleware(600), getUserProfile)  // 10 minutes
```

## SSL/TLS Configuration

### Let's Encrypt Setup

```bash
#!/bin/bash
# setup-ssl.sh

DOMAIN="yourdomain.com"
EMAIL="admin@yourdomain.com"

# Install Certbot
apt-get update
apt-get install -y certbot python3-certbot-nginx

# Stop nginx temporarily
systemctl stop nginx

# Obtain certificate
certbot certonly --standalone \
    --email $EMAIL \
    --agree-tos \
    --no-eff-email \
    -d $DOMAIN \
    -d www.$DOMAIN

# Start nginx
systemctl start nginx

# Test automatic renewal
certbot renew --dry-run

# Set up automatic renewal
crontab -l | { cat; echo "0 12 * * * /usr/bin/certbot renew --quiet"; } | crontab -

echo "SSL certificate installed successfully!"
```

## Scaling Considerations

### Auto-scaling Configuration

```yaml
# autoscaling.yml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: social-network-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: social-network
  minReplicas: 3
  maxReplicas: 20
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
  behavior:
    scaleUp:
      stabilizationWindowSeconds: 300
      policies:
      - type: Percent
        value: 100
        periodSeconds: 60
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
      - type: Percent
        value: 10
        periodSeconds: 60
```

## Next Steps

After successful deployment:

1. **Monitor application performance and errors**
2. **Set up alerting for critical issues**
3. **Implement CI/CD pipeline for automated deployments**
4. **Configure log aggregation and analysis**
5. **Plan for scaling based on user growth**
6. **Regular security updates and patches**
7. **Performance testing and optimization**
8. **Disaster recovery testing**

For detailed troubleshooting and maintenance guides, see the [Troubleshooting Guide](./Troubleshooting.md).