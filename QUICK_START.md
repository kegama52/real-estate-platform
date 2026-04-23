# Quick Start Guide - Real Estate Platform

## 🚀 Get Started in 5 Minutes

### Prerequisites
- Python 3.9+ installed
- Node.js & npm installed
- Git installed

---

## Backend Setup (Django)

### Step 1: Open Terminal & Navigate to Backend
```bash
cd backend
```

### Step 2: Create Virtual Environment
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

### Step 3: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 4: Setup Database
```bash
python manage.py makemigrations
python manage.py migrate
python manage.py populate_data
```

### Step 5: Create Admin User
```bash
python manage.py createsuperuser
# Follow prompts (use email as username)
```

### Step 6: Start Backend Server
```bash
python manage.py runserver
```

✅ **Backend Running at:** `http://localhost:8000`
- API Endpoints: `http://localhost:8000/api/`
- Admin Dashboard: `http://localhost:8000/admin/`

---

## Frontend Setup (React)

### Step 1: Open New Terminal & Navigate to Frontend
```bash
cd frontend
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Create Environment File
Create a file named `.env.local`:
```env
REACT_APP_API_URL=http://localhost:8000/api
REACT_APP_APP_NAME=Real Estate Platform
```

### Step 4: Start Frontend Server
```bash
npm start
```

✅ **Frontend Running at:** `http://localhost:3000`

---

## 🎯 Test the Platform

### 1. Register New User
1. Go to `http://localhost:3000/register`
2. Fill in registration form:
   - Email: `agent@example.com`
   - Password: `TestPassword123`
   - Phone: `254712345678`
   - User Type: Agent
3. Click "Sign Up"

### 2. Login
1. Go to `http://localhost:3000/login`
2. Use credentials from registration
3. You'll see welcome notification

### 3. List a Property
1. Click "List Property" in navigation
2. Fill in property details
3. Click "List Property"
4. View in Dashboard

### 4. Browse Properties
1. Go to Home page
2. See all properties in catalog
3. Click on any property for details
4. Submit inquiry

### 5. Admin Dashboard
1. Go to `http://localhost:8000/admin/`
2. Login with superuser account
3. Manage users, properties, inquiries

---

## 📱 Full Feature Walkthrough

### User Features
- ✅ User Registration (buyer/agent)
- ✅ Login with JWT tokens
- ✅ Profile Management
- ✅ Welcome Notification on login
- ✅ Auto-logout after inactivity

### Property Features
- ✅ Browse all properties
- ✅ Search & filter properties
- ✅ View property details
- ✅ See property images, features
- ✅ View agent contact info
- ✅ Submit property inquiry

### Agent Features
- ✅ List new properties
- ✅ Edit property details
- ✅ Promote properties
- ✅ Delete properties
- ✅ View property views count
- ✅ View & manage inquiries
- ✅ View agent statistics

### Admin Features
- ✅ Manage all users
- ✅ Approve/verify agents
- ✅ Manage properties
- ✅ Feature/unfeature properties
- ✅ View all inquiries
- ✅ Manage content (categories, locations)

---

## 🔗 API Quick Reference

### Authentication
```bash
# Register
curl -X POST http://localhost:8000/api/users/register/ \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","first_name":"John","last_name":"Doe","password":"SecurePass123","phone_number":"254712345678","user_type":"buyer"}'

# Login
curl -X POST http://localhost:8000/api/users/login/ \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"SecurePass123"}'
```

### Properties
```bash
# List all properties
curl http://localhost:8000/api/properties/

# Get featured properties
curl http://localhost:8000/api/properties/featured/

# Create property (requires auth)
curl -X POST http://localhost:8000/api/properties/ \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"2BR Apartment","description":"Nice apartment","price":"5000000","county":1,"category":1,"bedrooms":2,"bathrooms":1}'
```

---

## 📁 Project Structure

```
real-estate-platform/
├── backend/                    # Django REST API
│   ├── config/                # Django settings
│   ├── users/                 # User management
│   ├── properties/            # Property management
│   ├── payments/              # Payment integration
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env                   # Configuration
│   └── db.sqlite3             # Database (auto-created)
│
├── frontend/                  # React Frontend
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── pages/             # Page components
│   │   ├── services/          # API services
│   │   ├── context/           # React Context
│   │   └── App.jsx            # Main app
│   ├── package.json
│   ├── .env.local             # Frontend env
│   └── public/
│
├── BACKEND_SETUP.md           # Backend setup guide
├── BACKEND_IMPLEMENTATION.md  # Backend details
├── API_REFERENCE.md           # API documentation
└── QUICK_START.md             # This file
```

---

## ⚙️ Configuration

### Backend (.env)
```env
DEBUG=True
SECRET_KEY=your-secret-key
DB_ENGINE=django.db.backends.sqlite3
CORS_ALLOWED_ORIGINS=http://localhost:3000
```

### Frontend (.env.local)
```env
REACT_APP_API_URL=http://localhost:8000/api
REACT_APP_APP_NAME=Real Estate Platform
```

---

## 🔍 Troubleshooting

### Backend Won't Start
```bash
# Check if port 8000 is in use
netstat -ano | findstr :8000  # Windows
lsof -i :8000                  # macOS/Linux

# If needed, use different port
python manage.py runserver 8001
```

### Frontend Won't Connect to Backend
- Check `REACT_APP_API_URL` in `.env.local`
- Make sure backend is running
- Check CORS settings in backend `.env`

### Database Issues
```bash
# Reset database (development only)
rm db.sqlite3
python manage.py migrate
python manage.py populate_data
python manage.py createsuperuser
```

### Module Not Found Errors
```bash
# Reinstall dependencies
pip install -r requirements.txt --force-reinstall
```

---

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| `BACKEND_SETUP.md` | Detailed backend setup instructions |
| `API_REFERENCE.md` | Complete API endpoint documentation |
| `BACKEND_IMPLEMENTATION.md` | Backend features & architecture |
| `ARCHITECTURE.md` | Overall system design |
| `SETUP_GUIDE.md` | Initial project setup |
| `FRONTEND_SETUP.md` | Frontend setup guide |

---

## 🎨 Frontend Technologies

- **Framework:** React 18
- **Routing:** React Router v6
- **Styling:** Tailwind CSS
- **State Management:** React Context API
- **HTTP Client:** Axios
- **Authentication:** JWT tokens

---

## 🗄️ Backend Technologies

- **Framework:** Django 4.2
- **API:** Django REST Framework
- **Authentication:** SimpleJWT
- **Database:** SQLite (dev) / PostgreSQL (prod)
- **CORS:** django-cors-headers

---

## 🚀 Deployment Ready

### Backend Deployment Checklist
- [ ] Set `DEBUG=False`
- [ ] Use production `SECRET_KEY`
- [ ] Configure PostgreSQL
- [ ] Set ALLOWED_HOSTS
- [ ] Configure CORS for frontend domain
- [ ] Setup email backend
- [ ] Use production WSGI (Gunicorn)
- [ ] Enable HTTPS/SSL

### Frontend Deployment Checklist
- [ ] Update `REACT_APP_API_URL` to production backend
- [ ] Run `npm run build`
- [ ] Deploy to hosting (Vercel, Netlify, etc.)
- [ ] Configure environment variables

---

## 📞 Support

### Common Issues & Solutions

**Issue:** Port 3000 already in use
```bash
npm start -- --port 3001
```

**Issue:** CORS errors
- Check `CORS_ALLOWED_ORIGINS` in backend `.env`
- Ensure frontend URL matches exactly

**Issue:** Token expiry
- Frontend automatically refreshes tokens
- Check browser console for auth errors

**Issue:** Property images not loading
- Ensure media directory is created
- Check media file permissions

---

## 🎯 Next Steps

1. ✅ Follow this quick start guide
2. ✅ Test all features in the platform
3. ✅ Read `API_REFERENCE.md` for advanced usage
4. ✅ Customize for your needs
5. ✅ Deploy to production

---

## 📝 Sample Test Data

### Test Admin Account
- Email: (your superuser email)
- Password: (your superuser password)

### Test User Accounts
Register new accounts using the form:
- Role: Buyer or Agent
- Email: Any valid email
- Password: Minimum 8 characters

---

## 🎓 Learn More

- **Django Docs:** https://docs.djangoproject.com/
- **React Docs:** https://react.dev
- **REST API Best Practices:** https://restfulapi.net/
- **JWT Auth:** https://jwt.io/

---

## ✨ Features Implemented

### Backend
- ✅ JWT Authentication
- ✅ User Management
- ✅ Property CRUD
- ✅ Property Search & Filter
- ✅ Property Inquiries
- ✅ Admin Dashboard
- ✅ Role-Based Access
- ✅ Error Handling
- ✅ CORS Support
- ✅ Data Validation

### Frontend
- ✅ Authentication Flow
- ✅ Property Browsing
- ✅ Property Details
- ✅ Property Listing
- ✅ Dashboard
- ✅ About Page
- ✅ Contact Page
- ✅ Responsive Design
- ✅ Navigation
- ✅ Back Button
- ✅ Edit/Promote/Delete Properties
- ✅ Property Inquiries

---

**Happy Coding! 🎉**

For detailed information, refer to the specific setup guides mentioned above.

