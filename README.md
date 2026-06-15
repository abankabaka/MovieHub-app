# MovieHub - Production-Ready Movie Streaming Platform

A modern Netflix-inspired streaming platform optimized for African users and mobile devices.

## 🚀 Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first CSS
- **Shadcn UI** - Beautiful component library
- **Framer Motion** - Smooth animations

### Backend
- **NestJS** - Progressive Node.js framework
- **TypeScript** - Type safety
- **JWT Authentication** - Secure authentication
- **REST API** - Standard API design

### Database & Storage
- **PostgreSQL** - Primary database
- **Prisma ORM** - Database toolkit
- **Cloudflare R2** - Object storage
- **FFmpeg** - Video processing

## 📁 Project Structure

```
moviehub/
├── frontend/                 # Next.js frontend application
│   ├── app/                 # App Router pages
│   ├── components/          # Reusable components
│   ├── lib/                 # Utility functions
│   ├── hooks/               # Custom React hooks
│   ├── types/               # TypeScript types
│   └── public/              # Static assets
├── backend/                 # NestJS backend application
│   ├── src/
│   │   ├── modules/         # Feature modules
│   │   ├── common/          # Shared utilities
│   │   ├── auth/            # Authentication module
│   │   └── config/          # Configuration files
│   ├── prisma/              # Database schema
│   └── test/                # Test files
├── docker-compose.yml       # Docker configuration
└── README.md               # This file
```

## 🛠️ Installation

### Prerequisites
- Node.js >= 18.0.0
- npm >= 9.0.0
- PostgreSQL >= 14
- Docker (optional)

### Setup Steps

1. **Clone the repository**
```bash
git clone <repository-url>
cd moviehub
```

2. **Install dependencies**
```bash
npm install
```

3. **Environment Configuration**

Create `.env` files in both frontend and backend directories:

**Backend (.env)**
```env
DATABASE_URL="postgresql://user:password@localhost:5432/moviehub"
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="7d"
CLOUDFLARE_R2_ACCESS_KEY="your-r2-access-key"
CLOUDFLARE_R2_SECRET_KEY="your-r2-secret-key"
CLOUDFLARE_R2_BUCKET="moviehub-videos"
CLOUDFLARE_R2_ACCOUNT_ID="your-account-id"
PORT=3001
NODE_ENV=development
```

**Frontend (.env.local)**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

4. **Database Setup**
```bash
npm run db:generate
npm run db:migrate
```

5. **Run Development Server**
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend: http://localhost:3001

## 🚢 Deployment

### Docker Deployment

```bash
npm run docker:build
npm run docker:up
```

### Manual Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

## 📚 API Documentation

API endpoints are documented using Swagger/OpenAPI. Access the documentation at:
```
http://localhost:3001/api/docs
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run frontend tests
npm run test:frontend

# Run backend tests
npm run test:backend
```

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Protected routes
- Rate limiting
- CORS configuration
- Input validation
- SQL injection prevention (Prisma)

## 📊 Scaling to 10,000 Concurrent Users

See [SCALING.md](./SCALING.md) for comprehensive scaling strategies.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 👥 Team

- Development Team
- UI/UX Design Team
- DevOps Team

## 📞 Support

For support, email support@moviehub.com or create an issue in the repository.
