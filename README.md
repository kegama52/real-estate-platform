# Real Estate Platform - Kenya

A professional full-stack real estate platform for Kenya, serving all 47 counties with secure M-Pesa payment integration.

## 📋 Project Overview

### Features
- **Nationwide Coverage**: All 47 Kenyan counties with hierarchical location system
- **Secure Payments**: M-Pesa Daraja API (STK Push) integration
- **Responsive Design**: Tailwind CSS for mobile-first UI
- **JWT Authentication**: Secure user authentication
- **Advanced Search**: Filter by county, price, category, and amenities
- **Agent Management**: Verified real estate agents
- **User Roles**: Agents, Buyers, and Administrators

## 🏗️ Architecture

### Backend Stack
- **Framework**: Django REST Framework
- **Database**: PostgreSQL
- **Authentication**: JWT (Simple JWT)
- **Payment Gateway**: M-Pesa Daraja API
- **Task Queue**: Celery + Redis

### Frontend Stack
- **Framework**: React 18
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Routing**: React Router v6

## 📁 Project Structure

```
real-estate-platform/
├── backend/
│   ├── config/               # Django configuration
│   ├── properties/           # Property models & views
│   │   ├── models.py        # Location, Property, PropertyImage
│   │   ├── serializers.py
│   │   ├── views.py
│   │   └── urls.py
│   ├── payments/            # M-Pesa integration
│   │   ├── models.py        # MpesaTransaction, PaymentGatewayConfig
│   │   ├── mpesa_integration.py  # Daraja API client
│   │   ├── callbacks.py      # M-Pesa callback handler
│   │   ├── views.py
│   │   └── serializers.py
│   ├── users/               # Custom user models
│   │   ├── models.py        # CustomUser, UserProfile
│   │   ├── serializers.py
│   │   └── views.py
│   └── requirements.txt
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── PropertySearch.jsx  # County search component
    │   │   ├── PropertyCard.jsx    # Property listing card
    │   │   ├── PropertyDetail.jsx  # Detailed property view
    │   │   └── Hero.jsx            # Landing hero section
    │   ├── services/
    │   │   ├── propertyService.js  # Property API calls
    │   │   └── paymentService.js   # Payment API calls
    │   ├── App.jsx
    │   └── index.js
    └── package.json
```

## 🔧 Backend Setup

### 1. Create Virtual Environment
```bash
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
```

### 2. Install Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 3. Environment Variables
Create `.env` file:
```env
DEBUG=True
SECRET_KEY=your-secret-key-here
DATABASE_URL=postgresql://user:password@localhost:5432/realestate

# M-Pesa Daraja API (Sandbox)
MPESA_CONSUMER_KEY=your-consumer-key
MPESA_CONSUMER_SECRET=your-consumer-secret
MPESA_BUSINESS_SHORT_CODE=174379
MPESA_PASSKEY=bfb279f9aa9bdbcf158e97dd71a467cd
MPESA_CALLBACK_URL=https://yourdomain.com/api/payments/mpesa/callback/

# JWT Settings
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24
```

### 4. Database Migrations
```bash
python manage.py migrate
```

### 5. Create Superuser
```bash
python manage.py createsuperuser
```

### 6. Run Development Server
```bash
python manage.py runserver
```

## 🚀 Frontend Setup

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Environment Variables
Create `.env` file:
```env
REACT_APP_API_URL=http://localhost:8000/api
REACT_APP_ENV=development
```

### 3. Start Development Server
```bash
npm start
```

The app will open at `http://localhost:3000`

## QA and Defect Tracking
- Utilizes GitHub Issues for structured defect reporting with templates including Steps to Reproduce, Expected Result, Actual Result, and Severity.
- Supports GitHub Projects Kanban workflow for QA: To Do, In Progress, Testing, Done.
- Includes mobile-first Cypress responsiveness testing under `frontend/cypress/e2e/mobile-responsiveness.cy.js`.

## Key Components Explained

### Django Models

#### Location Model
Hierarchical structure for Kenya's geography:
```python
# County -> Sub-County -> Area
location = Location.objects.create(
    name="Nairobi",
    location_type="county",
    code="NRB"
)
```

#### Property Model
Complete property listing with pricing in KES:
```python
property = Property.objects.create(
    title="2-Bedroom Apartment in Westlands",
    price=Decimal("3500000.00"),  # KES
    currency="KES",
    county=nairobi_county,
    category=residential,
    # ... other fields
)
```

#### MpesaTransaction Model
Tracks all M-Pesa payments:
```python
transaction = MpesaTransaction.objects.create(
    user=user,
    amount=Decimal("1000.00"),
    phone_number="254712345678",
    transaction_type="property_inquiry",
    status="pending"
)
```

### M-Pesa Integration

#### STK Push Request
```python
from payments.mpesa_integration import get_mpesa_client

mpesa = get_mpesa_client()
response = mpesa.initiate_stk_push(
    phone_number="254712345678",
    amount=Decimal("1000.00"),
    account_reference="PROP-001",
    transaction_description="Property inquiry fee",
    callback_url="https://yourdomain.com/api/payments/mpesa/callback/"
)

# Response
{
    "ResponseCode": "0",
    "ResponseDescription": "Success. Request accepted for processing",
    "MerchantRequestID": "29115-34620561-1",
    "CheckoutRequestID": "ws_CO_DMZ_12321212121_..." 
}
```

#### Callback Handler
M-Pesa sends callback to your endpoint when payment completes:
```python
@csrf_exempt
def mpesa_callback_handler(request):
    """
    Receives payment confirmation from M-Pesa
    Updates transaction status to 'completed'
    """
    # Callback structure:
    # {
    #   "Result": {
    #     "ResultCode": 0,
    #     "ResultDesc": "The service request...",
    #     "ResultParameters": {
    #       "ResultParameter": [
    #         {"Key": "Amount", "Value": 1000},
    #         {"Key": "MpesaReceiptNumber", "Value": "LHD61H8J60W"},
    #         ...
    #       ]
    #     }
    #   }
    # }
    pass
```

### React Components

#### PropertySearch Component
Filters properties by Kenyan counties with price range:
```jsx
<PropertySearch 
  onSearch={(filters) => {
    // filters = { county: 32, minPrice: 1000000, maxPrice: 5000000 }
    fetchProperties(filters);
  }}
/>
```

Features:
- All 47 Kenyan counties dropdown
- Dynamic sub-counties/areas based on selection
- Price range slider with KES formatting
- Category and bedroom filters
- Active filter badges

#### PropertyCard Component
Displays property in grid layout:
```jsx
<PropertyCard 
  property={propertyData}
  onImageError={() => console.log('Image failed')}
/>
```

Shows:
- Property images gallery
- Price in KES with currency symbol
- Location hierarchy
- Bedrooms, bathrooms, square feet
- Status badge (Available, Sold, Rented)
- Agent information
- Quick action buttons

#### PropertyDetail Component
Comprehensive property view:
```jsx
<PropertyDetail />  // Takes slug from URL params
```

Includes:
- Full image gallery with thumbnails
- Complete property description
- Amenities/features list
- Agent contact information
- Inquiry form with contact details
- Payment/viewing scheduling

## 💳 Payment Flow

1. **User Initiates Payment**
   ```javascript
   const result = await initiateSTKPush({
     phone_number: '254712345678',
     amount: '1000',
     transaction_type: 'property_inquiry',
     description: 'Property inquiry fee'
   });
   ```

2. **STK Prompt Appears on Phone**
   - Customer sees Safaricom prompt
   - Enters M-Pesa PIN
   - Payment completes

3. **M-Pesa Sends Callback**
   - Backend receives confirmation
   - Updates transaction status
   - Sends confirmation email
   - Updates property listing status

4. **Frontend Confirms Payment**
   - Poll transaction status
   - Show success/failure message
   - Update UI accordingly

## 🔐 Security Features

- **JWT Authentication**: Secure API endpoints
- **M-Pesa Encryption**: Base64 password generation
- **CORS Protection**: Cross-origin request validation
- **User Roles**: Agent, Buyer, Admin with permission levels
- **Verification**: Agent KYC verification required

## 📊 Database Schema

### Key Relationships
```
User (Agent/Buyer/Admin)
├── Properties (1:M)
├── MpesaTransactions (1:M)
└── UserProfile (1:1)

Property
├── Images (1:M)
├── Features (1:M)
├── County (M:1 to Location)
├── SubCounty (M:1 to Location)
└── Agent (M:1 to User)

Location
└── Parent Location (Hierarchical: County -> SubCounty -> Area)
```

## 🚀 Deployment

### Production Checklist
- [ ] Update M-Pesa to production credentials
- [ ] Set `DEBUG=False` in Django
- [ ] Configure allowed hosts
- [ ] Set up database backups
- [ ] Enable HTTPS
- [ ] Configure CORS properly
- [ ] Set up email service for notifications
- [ ] Deploy static files to CDN

### Deployment Platforms
- **Backend**: Heroku, Railway, PythonAnywhere
- **Frontend**: Vercel, Netlify, AWS S3 + CloudFront

## 📱 API Endpoints

### Properties
- `GET /api/properties/` - List properties with filters
- `GET /api/properties/{slug}/` - Get property details
- `POST /api/properties/{id}/inquiries/` - Submit inquiry
- `POST /api/properties/{id}/viewings/` - Schedule viewing

### Locations
- `GET /api/locations/` - Get all locations
- `GET /api/locations/sub-counties/` - Get sub-counties by county
- `GET /api/locations/areas/` - Get areas by sub-county

### Payments
- `POST /api/payments/mpesa/initiate/` - Initiate STK Push
- `POST /api/payments/mpesa/verify/` - Verify transaction
- `GET /api/payments/mpesa/history/` - Get user transactions

### Authentication
- `POST /api/auth/login/` - Login with credentials
- `POST /api/auth/token/refresh/` - Refresh JWT token
- `POST /api/auth/register/` - Register new account

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

## 📞 Support

For support, email support@realestate.ke or create an issue in the repository.

---

**Built with ❤️ for the Kenyan Real Estate Market**
