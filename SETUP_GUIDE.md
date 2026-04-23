# Real Estate Platform - Complete Setup Guide

A professional full-stack real estate platform for Kenya with React frontend and Django backend. Serves all 47 Kenyan counties with secure M-Pesa payment integration.

## 📦 Project Overview

### Technology Stack

**Backend:**
- Django 4.2 + Django REST Framework
- PostgreSQL Database
- JWT Authentication (Simple JWT)
- M-Pesa Daraja API Integration
- Celery + Redis (Task Queue)

**Frontend:**
- React 18
- React Router v6
- Tailwind CSS
- Axios
- Context API for state management

## 🚀 Quick Start

### Backend Setup

```bash
# 1. Navigate to backend
cd backend

# 2. Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Create .env file with configuration
cat > .env << EOF
DEBUG=True
SECRET_KEY=your-secret-key-here
DATABASE_URL=postgresql://user:password@localhost:5432/realestate

# M-Pesa Settings (Sandbox)
MPESA_CONSUMER_KEY=your-consumer-key
MPESA_CONSUMER_SECRET=your-consumer-secret
MPESA_BUSINESS_SHORT_CODE=174379
MPESA_PASSKEY=bfb279f9aa9bdbcf158e97dd71a467cd
MPESA_CALLBACK_URL=https://yourdomain.com/api/payments/mpesa/callback/

JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24
EOF

# 5. Run migrations
python manage.py migrate

# 6. Create superuser
python manage.py createsuperuser

# 7. Load initial data (locations)
python manage.py loaddata locations  # if fixture exists

# 8. Run development server
python manage.py runserver
```

Backend runs at: `http://localhost:8000`

### Frontend Setup

```bash
# 1. Navigate to frontend
cd frontend

# 2. Install dependencies
npm install

# 3. Create .env file
cat > .env << EOF
REACT_APP_API_URL=http://localhost:8000/api
REACT_APP_ENV=development
EOF

# 4. Start development server
npm start
```

Frontend runs at: `http://localhost:3000`

## 📁 Project Structure

```
real-estate-platform/
├── backend/
│   ├── config/                      # Django settings
│   ├── properties/
│   │   ├── models.py               # Location, Property, PropertyImage
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   └── migrations/
│   ├── payments/
│   │   ├── models.py               # MpesaTransaction, PaymentGatewayConfig
│   │   ├── mpesa_integration.py    # Daraja API client
│   │   ├── callbacks.py            # M-Pesa callback handler
│   │   ├── views.py
│   │   ├── serializers.py
│   │   └── urls.py
│   ├── users/
│   │   ├── models.py               # CustomUser, UserProfile
│   │   ├── serializers.py
│   │   ├── views.py
│   │   └── urls.py
│   ├── manage.py
│   └── requirements.txt
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Navigation.jsx       # Top nav with auth
    │   │   ├── Footer.jsx           # Footer
    │   │   ├── Hero.jsx             # Landing hero
    │   │   ├── PropertySearch.jsx   # County search
    │   │   ├── PropertyCard.jsx     # Property item
    │   │   ├── PropertyDetail.jsx   # Property view
    │   │   └── MpesaPaymentModal.jsx # Payment modal
    │   ├── context/
    │   │   └── AuthContext.jsx      # Auth state
    │   ├── pages/
    │   │   ├── Home.jsx             # Homepage
    │   │   ├── Login.jsx            # Login
    │   │   └── Register.jsx         # Register
    │   ├── services/
    │   │   ├── authService.js       # Auth API
    │   │   ├── propertyService.js   # Property API
    │   │   └── paymentService.js    # Payment API
    │   ├── App.jsx                  # Main app
    │   ├── index.jsx                # Entry point
    │   └── index.css                # Styles
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── .env.example
    └── package.json
```

## 🔑 Key Features Implemented

### Backend Features ✅

#### Models
- **Location**: Hierarchical (County → Sub-County → Area) for all 47 Kenyan counties
- **Property**: Complete listing with price (KES), images, features
- **PropertyImage**: Gallery support
- **PropertyFeature**: Amenities/features list
- **CustomUser**: Agent, Buyer, Admin roles
- **MpesaTransaction**: Payment tracking
- **PaymentGatewayConfig**: M-Pesa credentials

#### M-Pesa Integration
- STK Push implementation
- Callback handler for payment confirmation
- Transaction status verification
- Automatic database updates on payment completion

#### API Endpoints
```
Properties:
- GET /api/properties/ - List with filters
- GET /api/properties/{slug}/ - Details
- POST /api/properties/{id}/inquiries/ - Submit inquiry
- POST /api/properties/{id}/viewings/ - Schedule viewing

Locations:
- GET /api/locations/ - All locations
- GET /api/locations/sub-counties/ - By county
- GET /api/locations/areas/ - By sub-county

Payments:
- POST /api/payments/mpesa/initiate/ - STK Push
- POST /api/payments/mpesa/verify/ - Check status
- GET /api/payments/mpesa/history/ - User transactions

Auth:
- POST /api/users/register/
- POST /api/users/login/
- POST /api/users/token/refresh/
- GET /api/users/profile/
- PATCH /api/users/profile/
```

### Frontend Features ✅

#### Components
- **Navigation**: Responsive navbar with auth states
- **Hero**: Landing page with CTA
- **PropertySearch**: County dropdown (47 counties) with price range, category, bedrooms
- **PropertyCard**: Grid item with images, price, details
- **PropertyDetail**: Full property view with gallery
- **MpesaPaymentModal**: STK Push integration with status polling
- **Footer**: Company info and links
- **Authentication**: Login/Register pages with validation

#### State Management
- **AuthContext**: Global auth state with login/logout
- localStorage for token persistence
- Automatic token refresh

#### Services
- **authService.js**: JWT token handling
- **propertyService.js**: Property CRUD operations
- **paymentService.js**: M-Pesa payment initiation and verification

## 💳 M-Pesa Payment Flow

### 1. User Initiates Payment
```javascript
await initiateSTKPush({
  phone_number: '254712345678',
  amount: '1000',
  transaction_type: 'property_inquiry',
  description: 'Property inquiry fee'
});
```

### 2. STK Prompt Appears
- Customer receives M-Pesa prompt on their phone
- They enter PIN to confirm

### 3. M-Pesa Sends Callback
```python
# Backend receives callback at /api/payments/mpesa/callback/
{
  "Result": {
    "ResultCode": 0,  # 0 = Success
    "ResultDesc": "The service request has been processed successfully.",
    "ResultParameters": {
      "ResultParameter": [
        {"Key": "Amount", "Value": 1000},
        {"Key": "MpesaReceiptNumber", "Value": "LHD61H8J60W"},
        {"Key": "PhoneNumber", "Value": "254712345678"}
      ]
    }
  }
}
```

### 4. Transaction Updated
- Status changed to 'completed'
- Receipt number stored
- User notified via email

## 🔐 Security Features

- JWT Token-based authentication
- Secure password hashing
- CORS protection
- M-Pesa API encryption (Base64 password)
- User role-based access control
- HTTPS recommended for production

## 📊 Database Schema

### Key Relationships
```
User (Agent/Buyer/Admin)
├── Properties (1:M)
├── MpesaTransactions (1:M)
└── UserProfile (1:1)

Property
├── PropertyImages (1:M)
├── PropertyFeatures (1:M)
├── County (M:1 to Location)
├── SubCounty (M:1 to Location)
└── Agent (M:1 to User)

Location (Hierarchical)
├── Parent (self-referencing)
└── Children (all sub-locations)

MpesaTransaction
├── User (M:1)
├── Status (pending/completed/failed)
└── Result data (JSON)
```

## 🧪 Testing

### Backend Tests
```bash
# Run all tests
python manage.py test

# Run specific app tests
python manage.py test properties
python manage.py test payments

# Run with coverage
pytest --cov=.
```

### Frontend Tests
```bash
# Run tests
npm test

# Run with coverage
npm test -- --coverage
```

## 🚢 Deployment

### Backend (Django)
1. Set `DEBUG=False`
2. Configure allowed hosts
3. Use PostgreSQL database
4. Set up static files with CDN
5. Configure email backend
6. Deploy to Heroku, Railway, or AWS

### Frontend (React)
1. Build production bundle: `npm run build`
2. Deploy to Vercel, Netlify, or AWS S3 + CloudFront
3. Configure API URL for production
4. Enable CORS on backend

### Environment Variables (Production)
```env
# Backend
DEBUG=False
SECRET_KEY=<strong-random-key>
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
DATABASE_URL=postgresql://...
MPESA_CONSUMER_KEY=<production-key>
MPESA_CONSUMER_SECRET=<production-secret>
MPESA_CALLBACK_URL=https://yourdomain.com/api/payments/mpesa/callback/

# Frontend
REACT_APP_API_URL=https://api.yourdomain.com/api
REACT_APP_ENV=production
```

## 📞 API Documentation

### Get Properties with Filters
```bash
GET /api/properties/?county=32&min_price=1000000&max_price=5000000&category=residential
```

Response:
```json
{
  "count": 150,
  "next": "...",
  "results": [
    {
      "id": 1,
      "slug": "2-bedroom-apartment-westlands",
      "title": "2-Bedroom Apartment in Westlands",
      "price": "3500000.00",
      "currency": "KES",
      "county": {"id": 32, "name": "Nairobi"},
      "images": [...],
      "agent": {...},
      "status": "available"
    }
  ]
}
```

### Initiate M-Pesa Payment
```bash
POST /api/payments/mpesa/initiate/
Content-Type: application/json

{
  "phone_number": "254712345678",
  "amount": "1000",
  "transaction_type": "property_inquiry",
  "description": "Property inquiry fee"
}
```

Response:
```json
{
  "success": true,
  "transaction_id": "uuid-here",
  "checkout_request_id": "ws_CO_DMZ_...",
  "merchant_request_id": "29115-34620561-1",
  "response_code": "0",
  "message": "Success. Request accepted for processing"
}
```

## 🤝 Contributing

1. Clone the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make changes and commit: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

MIT License - See LICENSE file for details

## 💡 Tips & Tricks

### Development
- Use Django admin at `/admin` for data management
- Frontend runs in hot-reload mode for fast development
- Check browser console for API errors
- Use NetworkTab in DevTools to debug API calls

### M-Pesa Testing
- Use sandbox credentials initially
- Test with phone number: any valid format
- Approvals are instant in sandbox

### Performance
- Enable database query optimization
- Use pagination for large data sets
- Cache frequently accessed data
- Optimize images before uploading

## 🐛 Troubleshooting

### Backend Issues
```bash
# Reset migrations
python manage.py migrate zero

# Recreate database
python manage.py migrate

# Check configuration
python manage.py check
```

### Frontend Issues
```bash
# Clear cache
rm -rf node_modules package-lock.json
npm install

# Check environment variables
echo $REACT_APP_API_URL

# Clear browser cache
# Clear localStorage: localStorage.clear()
```

### M-Pesa Issues
- Verify consumer key/secret
- Check callback URL is accessible
- Monitor logs for callback failures
- Ensure passkey is correct

## 📈 Future Enhancements

- [ ] Advanced search with map view
- [ ] Virtual property tours
- [ ] AI-powered recommendations
- [ ] Chat with agents
- [ ] Mobile app (React Native)
- [ ] Analytics dashboard
- [ ] Multi-language support
- [ ] Video integration
- [ ] Blockchain for verification

## 📞 Support

For issues and questions:
- GitHub Issues: Create detailed issue report
- Email: support@realestate.ke
- Documentation: Check README files in each folder

---

**Built with ❤️ for the Kenyan Real Estate Market**

Last Updated: February 2026
