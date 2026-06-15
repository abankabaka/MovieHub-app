# MovieHub Deployment Guide

This guide covers deploying MovieHub to production using Docker and various cloud providers.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Environment Configuration](#environment-configuration)
- [Docker Deployment](#docker-deployment)
- [Manual Deployment](#manual-deployment)
- [Cloud Provider Deployment](#cloud-provider-deployment)
- [Database Setup](#database-setup)
- [Cloudflare R2 Setup](#cloudflare-r2-setup)
- [Monitoring and Logging](#monitoring-and-logging)
- [Security Best Practices](#security-best-practices)

## Prerequisites

- Docker and Docker Compose installed
- Node.js 18+ and npm 9+
- PostgreSQL 14+
- Cloudflare R2 account (for video storage)
- Domain name (optional but recommended)

## Environment Configuration

### Backend Environment Variables

Create `.env` file in the backend directory:

```env
DATABASE_URL="postgresql://user:password@host:5432/moviehub"
JWT_SECRET="your-super-secret-jwt-key-min-32-chars"
JWT_EXPIRES_IN="7d"
CLOUDFLARE_R2_ACCESS_KEY="your-r2-access-key"
CLOUDFLARE_R2_SECRET_KEY="your-r2-secret-key"
CLOUDFLARE_R2_BUCKET="moviehub-videos"
CLOUDFLARE_R2_ACCOUNT_ID="your-account-id"
PORT=3001
NODE_ENV=production
FRONTEND_URL="https://yourdomain.com"
```

### Frontend Environment Variables

Create `.env.local` file in the frontend directory:

```env
NEXT_PUBLIC_API_URL="https://api.yourdomain.com"
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
```

## Docker Deployment

### Quick Start

1. Clone the repository:
```bash
git clone <repository-url>
cd moviehub
```

2. Configure environment variables (see above)

3. Build and start containers:
```bash
docker-compose build
docker-compose up -d
```

4. Run database migrations:
```bash
docker-compose exec backend npx prisma migrate deploy
```

5. Access the application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- API Docs: http://localhost:3001/api/docs

### Production Docker Compose

For production, use the production docker-compose configuration:

```bash
docker-compose -f docker-compose.yml up -d
```

## Manual Deployment

### Backend Deployment

1. Install dependencies:
```bash
cd backend
npm install
```

2. Generate Prisma client:
```bash
npx prisma generate
```

3. Run database migrations:
```bash
npx prisma migrate deploy
```

4. Build the application:
```bash
npm run build
```

5. Start the application:
```bash
npm run start:prod
```

### Frontend Deployment

1. Install dependencies:
```bash
cd frontend
npm install
```

2. Build the application:
```bash
npm run build
```

3. Start the application:
```bash
npm start
```

## Cloud Provider Deployment

### AWS Deployment

#### Using EC2

1. Launch an EC2 instance with Ubuntu 22.04
2. Install Docker and Docker Compose
3. Clone the repository
4. Configure environment variables
5. Run `docker-compose up -d`
6. Set up an Application Load Balancer
7. Configure SSL/TLS certificates

#### Using ECS

1. Create an ECS cluster
2. Create task definitions for frontend and backend
3. Configure load balancers
4. Set up auto-scaling
5. Deploy using AWS CLI or Console

### Google Cloud Platform

#### Using Cloud Run

1. Build Docker images
2. Push to Google Container Registry
3. Deploy to Cloud Run:
```bash
gcloud run deploy moviehub-backend --image gcr.io/PROJECT-ID/moviehub-backend
gcloud run deploy moviehub-frontend --image gcr.io/PROJECT-ID/moviehub-frontend
```

#### Using GKE

1. Create a GKE cluster
2. Configure Kubernetes manifests
3. Deploy using kubectl:
```bash
kubectl apply -f k8s/
```

### DigitalOcean

#### Using App Platform

1. Connect your GitHub repository
2. Configure build settings
3. Add environment variables
4. Deploy

#### Using Droplets

1. Create a Droplet
2. Install Docker
3. Follow Docker deployment steps

## Database Setup

### PostgreSQL Configuration

For production, use a managed PostgreSQL service:

- AWS RDS
- Google Cloud SQL
- DigitalOcean Managed Database
- Railway
- Neon

### Database Optimization

```sql
-- Create indexes for better performance
CREATE INDEX idx_movie_category ON "Movie"("categoryId");
CREATE INDEX idx_movie_views ON "Movie"("views" DESC);
CREATE INDEX idx_watch_history_user ON "WatchHistory"("userId");
CREATE INDEX idx_watch_history_movie ON "WatchHistory"("movieId");
CREATE INDEX idx_favorite_user ON "Favorite"("userId");
CREATE INDEX idx_favorite_movie ON "Favorite"("movieId");
```

### Database Backup

Set up automated backups:

```bash
# Using pg_dump
pg_dump -U user -h host -d moviehub > backup.sql

# Restore
psql -U user -h host -d moviehub < backup.sql
```

## Cloudflare R2 Setup

1. Create an R2 bucket
2. Generate API keys
3. Configure environment variables
4. Set up custom domain (optional)
5. Configure CORS rules

### CORS Configuration

```json
{
  "AllowedOrigins": ["https://yourdomain.com"],
  "AllowedMethods": ["GET", "PUT", "DELETE"],
  "AllowedHeaders": ["*"],
  "MaxAgeSeconds": 3600
}
```

## Monitoring and Logging

### Application Monitoring

- Use Sentry for error tracking
- Set up Prometheus and Grafana for metrics
- Use LogRocket for session replay
- Configure New Relic or Datadog for APM

### Logging

```typescript
// Use structured logging
logger.info('User action', { userId, action, timestamp });
logger.error('API error', { error, stack, context });
```

## Security Best Practices

1. **Use HTTPS**: Configure SSL/TLS certificates
2. **Environment Variables**: Never commit secrets to git
3. **Rate Limiting**: Configure appropriate rate limits
4. **Input Validation**: Validate all user inputs
5. **SQL Injection**: Use Prisma ORM (prevents SQL injection)
6. **XSS Protection**: Sanitize user-generated content
7. **CORS**: Configure CORS properly
8. **Security Headers**: Set security headers (Helmet.js)
9. **Regular Updates**: Keep dependencies updated
10. **Backup Strategy**: Implement regular backups

### Security Headers

```typescript
// Add to main.ts
app.use(helmet());
app.use(
  hsts({
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  }),
);
```

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check DATABASE_URL
   - Verify PostgreSQL is running
   - Check network connectivity

2. **File Upload Failed**
   - Verify Cloudflare R2 credentials
   - Check bucket permissions
   - Verify file size limits

3. **Build Errors**
   - Clear node_modules and reinstall
   - Check Node.js version
   - Verify environment variables

## Performance Optimization

1. **Enable CDN**: Use Cloudflare CDN for static assets
2. **Database Pooling**: Configure connection pooling
3. **Caching**: Implement Redis caching
4. **Image Optimization**: Use WebP format
5. **Video Streaming**: Implement HLS/DASH streaming
6. **Lazy Loading**: Implement lazy loading for images
7. **Code Splitting**: Use Next.js code splitting
8. **Minification**: Enable minification in production

## Scaling

See [SCALING.md](./SCALING.md) for detailed scaling strategies.
