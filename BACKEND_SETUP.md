# Backend Setup Guide - Django Real Estate Platform

This guide will help you set up and run the Django backend for the real estate platform.

## Prerequisites

- Python 3.9 or higher
- pip (Python package manager)
- Virtual environment tool (venv or virtualenv)
- PostgreSQL (optional, SQLite used by default)

## Installation Steps

### 1. Create and Activate Virtual Environment

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

### 2. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 3. Environment Configuration

Copy the `.env` file and update it with your settings:

```bash
# Windows
copy .env .env.local

# macOS/Linux
cp .env .env.local
```

Then edit `.env.local` with your configuration:

```env
DEBUG=True
SECRET_KEY=your-secret-key-here
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

### 4. Database Setup

#### Using SQLite (Default - Development)

```bash
python manage.py makemigrations
python manage.py migrate
```

#### Using PostgreSQL (Production)

1. Update `.env`:
```env
DB_ENGINE=django.db.backends.postgresql
DB_NAME=realestate_db
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432
```

2. Run migrations:
```bash
python manage.py makemigrations
python manage.py migrate
```

### 5. Populate Initial Data

```bash
python manage.py populate_data
```

This command will create:
- All 47 Kenyan counties
- 5 property categories (Residential, Commercial, Industrial, Land, Mixed Use)

### 6. Create Superuser (Admin Account)

```bash
python manage.py createsuperuser
```

Follow the prompts to create your admin account.

### 7. Run Development Server

```bash
python manage.py runserver
```

The server will be available at: `http://localhost:8000`

## API Documentation

### Base URL
```
http://localhost:8000/api/
```

### Key Endpoints

#### Authentication
- **POST** `/users/register/` - Register new user
- **POST** `/users/login/` - Login user
- **POST** `/token/` - Obtain JWT token
- **POST** `/token/refresh/` - Refresh JWT token

#### Users
- **GET** `/users/users/` - List all users (admin only)
- **GET** `/users/users/{id}/` - Get user details
- **GET** `/users/profile/` - Get current user profile
- **PATCH** `/users/profile/` - Update current user profile
- **GET** `/users/agent_stats/` - Get agent statistics

#### Properties
- **GET** `/properties/` - List all properties (with filters)
- **POST** `/properties/` - Create new property
- **GET** `/properties/{id}/` - Get property details
- **PATCH** `/properties/{id}/` - Update property
- **DELETE** `/properties/{id}/` - Delete property
- **GET** `/properties/featured/` - Get featured properties
- **GET** `/properties/promoted/` - Get promoted properties
- **GET** `/properties/my_properties/` - Get current user's properties
- **POST** `/properties/{id}/toggle_promote/` - Toggle property promotion
- **POST** `/properties/{id}/increment_views/` - Increment view count

#### Inquiries
- **GET** `/properties/inquiries/` - List all inquiries
- **POST** `/properties/inquiries/` - Create new inquiry
- **GET** `/properties/inquiries/{id}/` - Get inquiry details
- **PATCH** `/properties/inquiries/{id}/update_status/` - Update inquiry status
- **GET** `/properties/inquiries/my_inquiries/` - Get current user's inquiries
- **GET** `/properties/inquiries/property_inquiries/` - Get inquiries for user's properties

#### Locations
- **GET** `/properties/locations/` - List all locations
- **GET** `/properties/locations/{id}/` - Get location details

#### Categories
- **GET** `/properties/categories/` - List all property categories

## Local Development Testing

### Test User Registration

```bash
curl -X POST http://localhost:8000/api/users/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "first_name": "Test",
    "last_name": "User",
    "password": "securepassword123",
    "phone_number": "254712345678",
    "user_type": "buyer"
  }'
```

### Test User Login

```bash
curl -X POST http://localhost:8000/api/users/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "securepassword123"
  }'
```

### Test Get Properties

```bash
curl http://localhost:8000/api/properties/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Admin Interface

Access Django admin at: `http://localhost:8000/admin/`

Login with the superuser credentials you created.

### Admin Features:
- Manage users and their roles
- Manage properties and listings
- View and manage inquiries
- Manage locations and categories
- View analytics and statistics

## Database Models

### User Models
- **CustomUser** - Extended user model with roles (agent, buyer, admin)
- **UserProfile** - Additional user statistics and preferences

### Property Models
- **Location** - Hierarchical location data (counties, sub-counties, areas)
- **PropertyCategory** - Property types (Residential, Commercial, etc.)
- **Property** - Main property listing
- **PropertyImage** - Property images
- **PropertyFeature** - Property amenities/features
- **PropertyInquiry** - User inquiries about properties

## Configuration Files

### Important Files to Know:
- `config/settings.py` - Django settings
- `config/urls.py` - URL routing
- `.env` - Environment variables
- `requirements.txt` - Python dependencies
- `manage.py` - Django management script

## Common Commands

```bash
# Create migrations after model changes
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Populate initial data
python manage.py populate_data

# Create superuser
python manage.py createsuperuser

# Run development server
python manage.py runserver

# Create database backup (PostgreSQL)
pg_dump -U postgres realestate_db > backup.sql

# Restore database backup (PostgreSQL)
psql -U postgres realestate_db < backup.sql
```

## Production Deployment

When deploying to production:

1. Set `DEBUG=False` in `.env`
2. Use a strong `SECRET_KEY`
3. Update `ALLOWED_HOSTS` with your domain
4. Configure PostgreSQL instead of SQLite
5. Set up proper email backend
6. Configure CORS for your frontend domain
7. Use a production WSGI server (Gunicorn, uWSGI)
8. Set up SSL/HTTPS
9. Configure static files and media serving

## Troubleshooting

### Port Already in Use
```bash
# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:8000 | xargs kill -9
```

### Database Errors
```bash
# Reset database (development only)
rm db.sqlite3
python manage.py makemigrations
python manage.py migrate
python manage.py populate_data
python manage.py createsuperuser
```

### Migration Issues
```bash
# Check migration status
python manage.py showmigrations

# Revert specific migration
python manage.py migrate <app_name> <migration_name>
```

## Next Steps

1. Configure your frontend `.env` to point to `http://localhost:8000/api/`
2. Test user authentication flows
3. Test property listing and inquiry features
4. Set up M-Pesa integration (if needed)
5. Configure email backend for notifications

## Support

For issues or questions, check:
- Django documentation: https://docs.djangoproject.com/
- DRF documentation: https://www.django-rest-framework.org/
- Project README: ../README.md

