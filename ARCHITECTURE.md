# Kenyan Real Estate Platform - Architecture Documentation

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Layer                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  React 18 (SPA)                                      │   │
│  │  ├── Components (Hero, Search, Cards, Detail)        │   │
│  │  ├── Pages (Home, Login, Register)                   │   │
│  │  ├── Context (AuthContext)                           │   │
│  │  ├── Services (API calls)                            │   │
│  │  └── Tailwind CSS (Styling)                          │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                          ↓ HTTPS/REST
┌─────────────────────────────────────────────────────────────┐
│                  API Gateway / Router                        │
│  Nginx (Reverse Proxy)                                      │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│              Django Backend (REST API)                       │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Authentication                                       │   │
│  │ ├── JWT Token Generation/Validation                  │   │
│  │ ├── User Registration/Login                          │   │
│  │ └── Permission Checks                                │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Properties App                                       │   │
│  │ ├── Property CRUD operations                         │   │
│  │ ├── Location hierarchy (County/Sub-County/Area)      │   │
│  │ ├── Search & Filter endpoints                        │   │
│  │ ├── Image gallery management                         │   │
│  │ └── View tracking                                    │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Payments App (M-Pesa Integration)                    │   │
│  │ ├── STK Push Initiation                              │   │
│  │ ├── Daraja API Client                                │   │
│  │ ├── Callback Handler                                 │   │
│  │ ├── Transaction Logging                              │   │
│  │ └── Status Verification                              │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Users App                                            │   │
│  │ ├── Custom User Model (Agent/Buyer/Admin)            │   │
│  │ ├── Profile Management                               │   │
│  │ ├── KYC Verification                                 │   │
│  │ └── Role-based Access Control                        │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│               Data Layer                                     │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  PostgreSQL Database                                 │   │
│  │  ├── Users Table                                     │   │
│  │  ├── Properties Table                                │   │
│  │  ├── Locations Table (Hierarchical)                  │   │
│  │  ├── PropertyImages Table                            │   │
│  │  ├── MpesaTransactions Table                         │   │
│  │  └── Indices for performance                         │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│          External Services                                   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Safaricom M-Pesa Daraja API                         │   │
│  │  ├── OAuth2 Authentication                           │   │
│  │  ├── STK Push Endpoint                               │   │
│  │  ├── Query Status Endpoint                           │   │
│  │  └── Callback Webhook                                │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Email Service (SendGrid/AWS SES)                    │   │
│  │  ├── Transaction Confirmations                       │   │
│  │  ├── Password Resets                                 │   │
│  │  └── Marketing Emails                                │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Cloud Storage (AWS S3/Google Cloud)                 │   │
│  │  ├── Property Images                                 │   │
│  │  ├── User Profile Photos                             │   │
│  │  └── Documents                                       │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Data Models Relationship

```
CustomUser (Abstract: AbstractUser)
├── is_verified: Boolean
├── user_type: Choice(agent, buyer, admin)
├── phone_number: Unique String
├── profile_image: Image
├── Location: String
├── Properties: ForeignKey (Agent listing properties)
├── MpesaTransactions: ForeignKey
└── UserProfile: OneToOne

Location (Hierarchical)
├── name: String
├── location_type: Choice(county, sub_county, area)
├── parent: SelfForeignKey (for hierarchy)
├── code: String
└── children: Reverse relationship

Property
├── title: String
├── description: Text
├── slug: String (Unique)
├── price: Decimal (KES)
├── county: ForeignKey to Location
├── sub_county: ForeignKey to Location
├── area: ForeignKey to Location
├── category: ForeignKey to PropertyCategory
├── bedrooms/bathrooms: Integer
├── square_feet: Decimal
├── agent: ForeignKey to CustomUser
├── status: Choice(available, sold, rented, pending)
├── is_featured: Boolean
├── views_count: Integer
├── images: Reverse (PropertyImage)
├── features: Reverse (PropertyFeature)
└── timestamps: Created/Updated at

PropertyImage
├── property: ForeignKey
├── image: ImageField
├── is_primary: Boolean
└── timestamps

PropertyFeature
├── property: ForeignKey
├── feature: String (e.g., "Pool", "Gym")
└── Unique constraint on property + feature

MpesaTransaction
├── transaction_id: UUID
├── checkout_request_id: String (from M-Pesa)
├── user: ForeignKey to CustomUser
├── amount: Decimal
├── phone_number: String
├── transaction_type: Choice
├── status: Choice(pending, completed, failed, cancelled)
├── mpesa_receipt_number: String
├── result_code: String
├── result_description: Text
├── timestamps: Initiated/Completed at
└── metadata: JSON

PaymentGatewayConfig
├── consumer_key: String
├── consumer_secret: String
├── business_short_code: String
├── passkey: String
├── callback_url: URL
├── is_sandbox: Boolean
└── is_active: Boolean (Single active config)
```

## API Request/Response Flow for M-Pesa

### 1. Frontend Initiates Payment
```
Frontend → Django Backend
POST /api/payments/mpesa/initiate/
{
  "phone_number": "254712345678",
  "amount": "1000",
  "transaction_type": "property_inquiry",
  "description": "Property inquiry fee"
}
```

### 2. Backend Calls M-Pesa Daraja API
```
Django → Safaricom M-Pesa Daraja API
POST https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest

Headers:
  Authorization: Bearer {access_token}
  Content-Type: application/json

Body:
{
  "BusinessShortCode": "174379",
  "Password": "{base64_encoded}",
  "Timestamp": "20260215123456",
  "TransactionType": "CustomerPayBillOnline",
  "Amount": 1000,
  "PartyA": "254712345678",
  "PartyB": "174379",
  "PhoneNumber": "254712345678",
  "CallBackURL": "https://yourdomain.com/api/payments/mpesa/callback/",
  "AccountReference": "TRANS-UUID",
  "TransactionDesc": "Property inquiry fee"
}
```

### 3. M-Pesa Returns STK Push Response
```
M-Pesa → Frontend (via Django)
{
  "MerchantRequestID": "29115-34620561-1",
  "CheckoutRequestID": "ws_CO_DMZ_12345...",
  "ResponseCode": "0",
  "ResponseDescription": "Success. Request accepted for processing",
  "CustomerMessage": "Enter M-Pesa PIN on phone to complete transaction"
}
```

### 4. User Enters M-Pesa PIN
- Customer receives STK prompt on phone
- Enters PIN to confirm payment
- M-Pesa processes the transaction

### 5. M-Pesa Sends Callback
```
M-Pesa → Django Callback Handler
POST /api/payments/mpesa/callback/

{
  "Result": {
    "ResultCode": 0,
    "ResultDesc": "The service request has been processed successfully.",
    "OriginatorConversationID": "29115-34620561-1",
    "ConversationID": "AG_20260215_xyz",
    "TransactionID": "RKTUTIATAA",
    "ResultParameters": {
      "ResultParameter": [
        {"Key": "Amount", "Value": 1000},
        {"Key": "MpesaReceiptNumber", "Value": "LHD61H8J60W"},
        {"Key": "Balance", "Value": "49197.00"},
        {"Key": "TransactionDate", "Value": "20260215123456"},
        {"Key": "PhoneNumber", "Value": "254712345678"}
      ]
    }
  }
}
```

### 6. Backend Processes Callback
```
Django Backend:
1. Extract callback data
2. Parse Result Code (0 = Success)
3. Find MpesaTransaction by ConversationID
4. Update transaction status to 'completed'
5. Store M-Pesa receipt number
6. Trigger side effects:
   - Send confirmation email
   - Create invoice
   - Update property status if applicable
   - Emit webhook to frontend
7. Return 200 OK to M-Pesa
```

### 7. Frontend Polls for Confirmation
```
Frontend → Django Backend (polling)
GET /api/payments/mpesa/verify/?checkout_request_id=...

Every 1 second for up to 60 seconds
Until: status = 'completed' OR timeout
```

### 8. Display Success/Failure
```
Frontend:
- Success: Show confirmation + receipt
- Failure: Show error message + retry option
- Timeout: Show "Check your transaction" message
```

## Security Architecture

### Authentication Flow
```
1. User registers → CustomUser created with hashed password
2. User logs in → System generates JWT tokens (access + refresh)
3. Access token (15 min) sent in Authorization header
4. Backend validates token on each request
5. Token expires → Frontend uses refresh token to get new access token
6. User logs out → Tokens deleted from client + invalidated on server
```

### Data Security
```
- Passwords: Django's PBKDF2 hashing with salt
- API Keys: Environment variables (not in code)
- Sensitive Data: Encrypted database fields for M-Pesa
- HTTPS/TLS: All API communications encrypted
- CORS: Restricted to trusted domains
- CSRF Protection: Django CSRF tokens in forms
```

### M-Pesa Security
```
- Password Generation: Base64(ShortCode + Passkey + Timestamp)
- API Keys: Consumer Key/Secret stored securely
- Callback Verification: Check ResultCode and parameters
- Phone Validation: Format validation (254XXXXXXXXX)
- Amount Validation: Positive integer, reasonable limits
```

## Performance Optimization

### Database
```
- Indexes on: county, status, price, created_at
- Query optimization with select_related() for ForeignKeys
- Pagination for large lists (50 items per page)
- Caching for location data (rarely changes)
```

### API
```
- Gzip compression for responses
- JSON serialization optimization
- Lazy loading of property images
- Query batching to reduce N+1 problems
```

### Frontend
```
- Code splitting with React Router
- Image lazy loading with Intersection Observer
- Memoization of expensive computations
- Local caching of search results
- Minification and tree-shaking in production
```

## Scalability Considerations

### Horizontal Scaling
```
1. Load Balancer (Nginx/HAProxy)
   ↓
2. Multiple Django instances
   ↓
3. Shared PostgreSQL (can use read replicas)
   ↓
4. Redis for sessions/cache
   ↓
5. Celery workers for async tasks
```

### Database Optimization
```
- Read replicas for search queries
- Write primary for transactions
- Connection pooling (PgBouncer)
- Partitioning for large tables
- Archiving old transactions
```

### Content Delivery
```
- S3 + CloudFront for property images
- CDN for static assets
- Browser caching headers
- Service Worker for offline support
```

## Integration Points

### M-Pesa Daraja API
- **Endpoint**: https://sandbox.safaricom.co.ke (sandbox)
- **Authentication**: OAuth2 (consumer key/secret)
- **Key Operations**:
  - STK Push (Customer initiated)
  - Transaction Status Query
  - Callback Webhook

### Email Service
- **Provider**: SendGrid/AWS SES
- **Use Cases**:
  - Payment confirmations
  - Password resets
  - Marketing campaigns
  - Payment receipts

### Cloud Storage
- **Provider**: AWS S3 / Google Cloud Storage
- **Stored**: Property images, profile photos, documents
- **CDN**: CloudFront / Cloud CDN for delivery

## Environment Configurations

### Development
```
- Django: DEBUG = True
- Database: SQLite or local PostgreSQL
- Storage: Local filesystem
- M-Pesa: Sandbox API
- CORS: Localhost allowed
```

### Staging
```
- Django: DEBUG = False
- Database: PostgreSQL (test data)
- Storage: S3 (but with test bucket)
- M-Pesa: Sandbox API
- CORS: Staging domain
- Monitoring: Performance tracking
```

### Production
```
- Django: DEBUG = False
- Database: PostgreSQL (production RDS)
- Storage: S3 production bucket
- M-Pesa: Production API
- CORS: Production domain only
- Monitoring: Full observability
- Backup: Automated daily
- SSL: HTTPS only
```

## Deployment Architecture

### AWS Deployment Example
```
Route 53 (DNS)
    ↓
CloudFront (CDN)
    ↓
ALB (Load Balancer)
    ↓
ECS Fargate (Django containers)
    ↓
RDS PostgreSQL (Database)
    ↓
ElastiCache Redis (Cache)
    ↓
S3 (Media/Static files)
```

### Monitoring & Logging
```
- Application Logs: CloudWatch / ELK Stack
- Error Tracking: Sentry
- Performance: New Relic / DataDog
- Uptime: StatusPage.io
- Alerts: PagerDuty
```

---

**Architecture Last Updated: February 2026**
