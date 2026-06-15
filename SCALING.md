# MovieHub Scaling Guide

This guide covers scaling MovieHub to handle 10,000+ concurrent users.

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Horizontal Scaling](#horizontal-scaling)
- [Vertical Scaling](#vertical-scaling)
- [Database Scaling](#database-scaling)
- [Caching Strategy](#caching-strategy)
- [CDN and Content Delivery](#cdn-and-content-delivery)
- [Load Balancing](#load-balancing)
- [Video Streaming Optimization](#video-streaming-optimization)
- [Monitoring and Auto-scaling](#monitoring-and-auto-scaling)
- [Cost Optimization](#cost-optimization)

## Architecture Overview

### Current Architecture

```
┌─────────────┐
│   Frontend  │ (Next.js)
└──────┬──────┘
       │
       ↓
┌─────────────┐
│   Backend   │ (NestJS)
└──────┬──────┘
       │
       ↓
┌─────────────┐
│  PostgreSQL │
└─────────────┘
       │
       ↓
┌─────────────┐
│ Cloudflare  │
│     R2      │
└─────────────┘
```

### Scaled Architecture

```
                    ┌─────────────┐
                    │     CDN     │ (Cloudflare)
                    └──────┬──────┘
                           │
            ┌──────────────┼──────────────┐
            │              │              │
            ↓              ↓              ↓
    ┌───────────┐  ┌───────────┐  ┌───────────┐
    │ Frontend  │  │ Frontend  │  │ Frontend  │
    │ Instance 1│  │ Instance 2│  │ Instance 3│
    └─────┬─────┘  └─────┬─────┘  └─────┬─────┘
          │              │              │
          └──────────────┼──────────────┘
                         │
                         ↓
                ┌─────────────┐
                │ Load Balancer│
                └──────┬──────┘
                       │
            ┌──────────┼──────────┐
            │          │          │
            ↓          ↓          ↓
    ┌───────────┐ ┌───────────┐ ┌───────────┐
    │ Backend 1 │ │ Backend 2 │ │ Backend 3 │
    └─────┬─────┘ └─────┬─────┘ └─────┬─────┘
          │           │           │
          └───────────┼───────────┘
                      │
          ┌───────────┴───────────┐
          │                       │
          ↓                       ↓
   ┌───────────┐          ┌───────────┐
   │ PostgreSQL│          │   Redis   │
   │  Primary  │          │  Cluster  │
   └─────┬─────┘          └───────────┘
         │
    ┌────┴────┐
    │         │
    ↓         ↓
┌─────────┐ ┌─────────┐
│ Replica │ │ Replica │
└─────────┘ └─────────┘
```

## Horizontal Scaling

### Application Servers

#### Kubernetes Deployment

```yaml
# deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: moviehub-backend
spec:
  replicas: 5
  selector:
    matchLabels:
      app: moviehub-backend
  template:
    metadata:
      labels:
        app: moviehub-backend
    spec:
      containers:
      - name: backend
        image: moviehub-backend:latest
        resources:
          requests:
            memory: "512Mi"
            cpu: "500m"
          limits:
            memory: "1Gi"
            cpu: "1000m"
```

#### Auto-scaling

```yaml
# hpa.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: moviehub-backend-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: moviehub-backend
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
```

### Session Management

Use Redis for session storage:

```typescript
// Install @nestjs/platform-socket.io
// Configure Redis adapter
import { IoAdapter } from '@nestjs/platform-socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

export class RedisIoAdapter extends IoAdapter {
  async createIOServer(port: number, options?: any) {
    const server = await super.createIOServer(port, options);
    const pubClient = createClient({ url: process.env.REDIS_URL });
    const subClient = pubClient.duplicate();
    await Promise.all([pubClient.connect(), subClient.connect()]);
    server.adapter(createAdapter(pubClient, subClient));
    return server;
  }
}
```

## Vertical Scaling

### Server Specifications

For 10,000 concurrent users:

- **CPU**: 8-16 cores
- **RAM**: 16-32 GB
- **Storage**: 500 GB SSD
- **Network**: 10 Gbps

### Node.js Optimization

```typescript
// Increase worker threads
const cluster = require('cluster');
const numCPUs = require('os').cpus().length;

if (cluster.isMaster) {
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
} else {
  // Start application
}
```

## Database Scaling

### Read Replicas

Configure PostgreSQL read replicas:

```typescript
// prisma/schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  directUrl = env("DIRECT_URL") // For write operations
}
```

### Connection Pooling

```typescript
// Configure connection pool
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
  log: ['query', 'info', 'warn', 'error'],
});
```

### Database Indexing

```sql
-- Add indexes for frequently queried fields
CREATE INDEX CONCURRENTLY idx_movie_category_views ON "Movie"("categoryId", "views" DESC);
CREATE INDEX CONCURRENTLY idx_watch_history_user_updated ON "WatchHistory"("userId", "updatedAt" DESC);
CREATE INDEX CONCURRENTLY idx_movie_genre ON "Movie" USING GIN("genre");
```

### Partitioning

```sql
-- Partition watch history by date
CREATE TABLE watch_history_2024_q1 PARTITION OF "WatchHistory"
  FOR VALUES FROM ('2024-01-01') TO ('2024-04-01');
```

## Caching Strategy

### Redis Implementation

```typescript
// Install @nestjs/cache-manager and cache-manager-redis-store
import { CacheModule } from '@nestjs/cache-manager';
import * as redisStore from 'cache-manager-redis-store';

@Module({
  imports: [
    CacheModule.register({
      store: redisStore,
      host: process.env.REDIS_HOST,
      port: parseInt(process.env.REDIS_PORT),
      ttl: 300, // 5 minutes
    }),
  ],
})
export class AppModule {}
```

### Cache Strategies

1. **Movie Data**: Cache for 1 hour
2. **User Sessions**: Cache for 24 hours
3. **Search Results**: Cache for 5 minutes
4. **Analytics Data**: Cache for 15 minutes

```typescript
// Cache decorator
@Injectable()
export class MoviesService {
  @Cacheable('movies', 3600)
  async findAll() {
    return this.prisma.movie.findMany();
  }
}
```

## CDN and Content Delivery

### Cloudflare CDN Configuration

1. Enable Cloudflare CDN
2. Configure cache rules
3. Set up page rules
4. Enable Brotli compression
5. Configure image optimization

### Static Asset Caching

```typescript
// next.config.js
module.exports = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.r2.cloudflarestorage.com',
      },
    ],
  },
  compress: true,
  swcMinify: true,
}
```

## Load Balancing

### Nginx Configuration

```nginx
upstream backend {
  least_conn;
  server backend1:3001;
  server backend2:3001;
  server backend3:3001;
}

server {
  listen 80;
  
  location /api {
    proxy_pass http://backend;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
  }
}
```

### AWS Application Load Balancer

```bash
# Create target group
aws elbv2 create-target-group \
  --name moviehub-backend \
  --protocol HTTP \
  --port 3001 \
  --target-type ip

# Create load balancer
aws elbv2 create-load-balancer \
  --name moviehub-lb \
  --subnets subnet-123 subnet-456 \
  --security-groups sg-789
```

## Video Streaming Optimization

### HLS/DASH Streaming

```typescript
// Use FFmpeg to convert videos to HLS
ffmpeg(input)
  .outputOptions([
    '-c:v', 'libx264',
    '-c:a', 'aac',
    '-f', 'hls',
    '-hls_time', '10',
    '-hls_playlist_type', 'vod',
  ])
  .output('output.m3u8')
  .run();
```

### Adaptive Bitrate Streaming

```typescript
// Generate multiple quality levels
const qualities = [
  { resolution: '426x240', bitrate: '400k' },
  { resolution: '640x360', bitrate: '800k' },
  { resolution: '1280x720', bitrate: '2800k' },
  { resolution: '1920x1080', bitrate: '5000k' },
];

qualities.forEach(quality => {
  ffmpeg(input)
    .size(quality.resolution)
    .videoBitrate(quality.bitrate)
    .output(`output_${quality.resolution}.m3u8`)
    .run();
});
```

### Video Caching

```typescript
// Cache video segments
app.use('/videos', express.static('videos', {
  maxAge: '30d',
  setHeaders: (res, path) => {
    res.set('Cache-Control', 'public, max-age=2592000');
  },
}));
```

## Monitoring and Auto-scaling

### Prometheus Metrics

```typescript
// Install @willsoto/nestjs-prometheus
import { PrometheusModule } from '@willsoto/nestjs-prometheus';

@Module({
  imports: [
    PrometheusModule.register({
      path: '/metrics',
      defaultMetrics: {
        enabled: true,
      },
    }),
  ],
})
export class AppModule {}
```

### Grafana Dashboard

Create dashboards for:
- Request rate
- Response time
- Error rate
- Database connections
- Redis memory usage
- Video streaming metrics

### Auto-scaling Rules

```yaml
# Scale up when CPU > 70% for 5 minutes
# Scale down when CPU < 30% for 10 minutes
# Minimum 3 instances, maximum 20 instances
```

## Cost Optimization

### Reserved Instances

- Use AWS Reserved Instances for predictable workloads
- Save up to 75% compared to on-demand pricing

### Spot Instances

- Use Spot Instances for non-critical workloads
- Save up to 90% compared to on-demand pricing

### CDN Costs

- Use Cloudflare CDN (free tier available)
- Configure cache rules to reduce bandwidth
- Optimize image sizes

### Database Costs

- Use read replicas to distribute load
- Implement connection pooling
- Archive old data to reduce storage

### Video Storage Costs

- Use lifecycle policies to move old videos to cheaper storage
- Implement video compression
- Delete unused content

## Performance Benchmarks

### Expected Performance

For 10,000 concurrent users:

- **API Response Time**: < 200ms
- **Video Start Time**: < 2 seconds
- **Database Query Time**: < 50ms
- **Cache Hit Rate**: > 80%
- **Error Rate**: < 0.1%

### Load Testing

```bash
# Using k6
k6 run --vus 10000 --duration 30s load-test.js
```

## Disaster Recovery

### Backup Strategy

1. **Database Backups**: Daily automated backups
2. **File Backups**: Weekly full backups
3. **Configuration Backups**: Version control
4. **Multi-region Deployment**: Deploy across multiple regions

### Failover

```yaml
# Configure failover
primary:
  region: us-east-1
  database: postgres-primary

secondary:
  region: us-west-2
  database: postgres-replica
```

## Security at Scale

1. **DDoS Protection**: Use Cloudflare
2. **Rate Limiting**: Implement per-user rate limits
3. **API Gateway**: Use AWS API Gateway
4. **WAF**: Configure Web Application Firewall
5. **SSL/TLS**: Enable HTTPS everywhere

## Conclusion

By following this scaling guide, MovieHub can handle 10,000+ concurrent users with optimal performance and cost efficiency. Regular monitoring and optimization are key to maintaining performance at scale.
