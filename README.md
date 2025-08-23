# QC Modules Hub

A comprehensive web application for managing Quantum Chemistry Automation modules. Built with Next.js 14, TypeScript, Prisma, PostgreSQL, NextAuth, Tailwind CSS, and shadcn/ui.

## Features

### User Management
- **Two user roles**: ADMIN and USER
- **Admin privileges**: Can upload QC Core modules, review and approve/reject all submissions
- **User privileges**: Can upload Backend and Analyser modules, manage their own uploads
- **Public access**: Anonymous users can browse and download approved modules

### Module Types
- **QC Core**: Core framework code (admin only)
- **Backend**: Software-specific adapters (ORCA, Gaussian, VASP, etc.)
- **Analyser**: Analysis tools for extracting physical quantities

### Key Functionality
- **Upload system**: Support for .zip, .tar.gz, .tgz files up to 200MB
- **Review workflow**: Admin approval/rejection system with audit logging
- **Download tracking**: Download counters with basic throttling
- **Search & filtering**: By module type, software compatibility, keywords
- **File integrity**: SHA256 checksums for all uploaded files
- **Responsive UI**: Modern interface with shadcn/ui components

## Quick Start

### Prerequisites
- Docker and Docker Compose
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd qc-modules-hub
   ```

2. **Environment setup**
   ```bash
   cp .env.example .env
   # Edit .env if needed - default values work for local development
   ```

3. **Start the application**
   ```bash
   docker-compose up --build -d
   ```

4. **Initialize the database**
   ```bash
   # Wait for containers to be ready, then run:
   docker-compose exec web npx prisma migrate dev --name init
   docker-compose exec web npx prisma db seed
   ```

5. **Access the application**
   - Open http://localhost:3000
   - Admin login: `admin@example.com` / `ChangeMe123!`
   - Test user: `user1@example.com` / `password123`

## Project Structure

```
├── src/
│   ├── app/                    # Next.js 14 App Router
│   │   ├── api/               # API routes
│   │   ├── auth/              # Authentication pages
│   │   ├── download/          # Module browsing pages
│   │   ├── upload/            # Upload page
│   │   ├── admin/             # Admin pages
│   │   └── modules/[id]/      # Module detail pages
│   ├── components/            # Reusable components
│   │   ├── ui/               # shadcn/ui components
│   │   ├── layout/           # Layout components
│   │   └── modules/          # Module-specific components
│   └── lib/                   # Utilities and configurations
│       ├── auth.ts           # NextAuth configuration
│       ├── prisma.ts         # Database client
│       ├── upload.ts         # File upload utilities
│       └── utils.ts          # Common utilities
├── prisma/
│   ├── schema.prisma         # Database schema
│   └── seed.ts              # Database seeding
├── docker-compose.yml        # Docker services
├── Dockerfile               # Container configuration
└── README.md               # This file
```

## API Endpoints

### Public Endpoints
- `GET /api/modules` - List approved modules
- `GET /api/modules/[id]` - Get module details
- `GET /api/modules/[id]/download` - Download module file
- `GET /api/softwares` - List available software

### Authenticated Endpoints
- `POST /api/upload` - Upload new module
- `POST /api/auth/register` - User registration

### Admin Endpoints
- `GET /api/admin/pending` - List pending modules
- `POST /api/admin/modules/[id]/approve` - Approve module
- `POST /api/admin/modules/[id]/reject` - Reject module
- `DELETE /api/admin/modules/[id]/delete` - Delete module

## Database Schema

### Core Models
- **User**: User accounts with role-based permissions
- **Software**: Supported quantum chemistry software packages
- **Module**: Module metadata and status
- **File**: File information and storage paths
- **AuditLog**: Activity logging for admin actions

### Relationships
- Users can upload multiple modules
- Modules can be associated with specific software (Backend/Analyser types)
- Each module can have multiple files
- All admin actions are logged with timestamps

## Development

### Local Development Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up local database**
   ```bash
   # Start only the database
   docker-compose up db -d
   
   # Update DATABASE_URL in .env to use localhost:5432
   # Then run migrations
   npx prisma migrate dev
   npx prisma db seed
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

### Database Operations

```bash
# Generate Prisma client
npx prisma generate

# Create and run migrations
npx prisma migrate dev

# Reset database
npx prisma migrate reset

# Seed database
npx prisma db seed

# View database
npx prisma studio
```

### Testing the Complete Workflow

1. **User Registration & Login**
   - Visit `/auth/signup` to create a new user account
   - Login at `/auth/signin`

2. **Upload Module (as User)**
   - Go to `/upload`
   - Try uploading a "CORE" module (should be rejected - users can't upload CORE)
   - Upload a "BACKEND" or "ANALYSER" module successfully

3. **Admin Review**
   - Login as admin: `admin@example.com` / `ChangeMe123!`
   - Visit `/admin/review` to see pending modules
   - Approve or reject uploaded modules

4. **Public Download**
   - Visit `/download/core`, `/download/backends`, or `/download/analysers`
   - Browse and download approved modules
   - Check module detail pages at `/modules/[id]`

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@db:5432/qc_modules_hub` |
| `NEXTAUTH_URL` | Application URL | `http://localhost:3000` |
| `NEXTAUTH_SECRET` | NextAuth secret key | `dev_secret_example` |
| `ADMIN_EMAIL` | Initial admin email | `admin@example.com` |
| `ADMIN_PASSWORD` | Initial admin password | `ChangeMe123!` |
| `UPLOAD_DIR` | File upload directory | `/app/uploads` |
| `MAX_UPLOAD_MB` | Maximum file size in MB | `200` |

## Architecture Decisions

### Authentication
- NextAuth with credentials provider for simplicity
- Role-based access control (ADMIN/USER)
- Session-based authentication with JWT

### File Storage
- Local filesystem storage (Docker volumes)
- SHA256 checksums for integrity verification
- Organized by module ID for easy management

### Database Design
- Soft deletion for modules (preserves audit trail)
- Comprehensive audit logging
- Normalized schema with proper relationships

### Security Considerations
- File type validation (only compressed archives)
- Size limits on uploads
- Path traversal prevention
- Role-based API access control

## Production Deployment

### Security Improvements Needed
1. **Change default credentials** in environment variables
2. **Use proper secrets** for NEXTAUTH_SECRET
3. **Enable HTTPS** with reverse proxy (nginx/traefik)
4. **Set up proper backup** for database and uploads
5. **Implement rate limiting** on API endpoints
6. **Add proper logging** and monitoring

### Scaling Considerations
1. **Database**: Use managed PostgreSQL service
2. **File Storage**: Consider S3-compatible object storage
3. **Container Orchestration**: Kubernetes for larger deployments
4. **CDN**: For static assets and downloads

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and test thoroughly
4. Commit changes: `git commit -am 'Add feature'`
5. Push to branch: `git push origin feature-name`
6. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For issues and questions:
1. Check existing issues in the repository
2. Create a new issue with detailed description
3. Provide reproduction steps and environment details