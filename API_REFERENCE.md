# API Reference - Real Estate Platform

## Base URL
```
http://localhost:8000/api/
```

## Authentication

### Register User
**POST** `/users/register/`

Request:
```json
{
  "email": "user@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "password": "securepassword123",
  "phone_number": "254712345678",
  "user_type": "buyer"  // or "agent"
}
```

Response (201):
```json
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "user_type": "buyer",
    "phone_number": "254712345678",
    "is_verified": false,
    "created_at": "2026-02-16T10:00:00Z"
  },
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "message": "Registration successful"
}
```

### Login User
**POST** `/users/login/`

Request:
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

Response (200):
```json
{
  "user": { /* user object */ },
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

### Refresh Token
**POST** `/token/refresh/`

Request:
```json
{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

Response (200):
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

## Users

### Get Current User Profile
**GET** `/users/profile/`

Headers:
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Response (200):
```json
{
  "id": 1,
  "email": "user@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "user_type": "buyer",
  "phone_number": "254712345678",
  "profile_image": "https://...",
  "location": "Nairobi",
  "is_verified": true,
  "created_at": "2026-02-16T10:00:00Z"
}
```

### Update User Profile
**PATCH** `/users/profile/`

Headers:
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Request:
```json
{
  "first_name": "Jane",
  "last_name": "Smith",
  "location": "Mombasa"
}
```

Response (200): Updated user object

### Get Agent Statistics
**GET** `/users/agent_stats/`

Headers:
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Response (200):
```json
{
  "properties_count": 5,
  "total_views": 250,
  "inquiries_count": 12,
  "rating": 4.5
}
```

## Properties

### List Properties
**GET** `/properties/`

Query Parameters:
```
?county=1&status=available&category=1&ordering=-created_at&search=apartment&page=1
```

Response (200):
```json
{
  "count": 100,
  "next": "http://localhost:8000/api/properties/?page=2",
  "previous": null,
  "results": [
    {
      "id": 1,
      "slug": "cozy-apartment-kajiado",
      "title": "Cozy 1BR Apartment",
      "description": "Beautiful apartment...",
      "price": "5000000.00",
      "currency": "KES",
      "formatted_price": "KES 5,000,000.00",
      "county": 1,
      "county_name": "Kajiado",
      "sub_county": null,
      "area": null,
      "category": 1,
      "category_name": "Residential",
      "bedrooms": 1,
      "bathrooms": 1,
      "square_feet": "500.00",
      "agent": 1,
      "agent_name": "John Doe",
      "status": "available",
      "is_featured": false,
      "is_promoted": true,
      "views_count": 25,
      "images": [
        {
          "id": 1,
          "image": "https://...",
          "alt_text": "Front view",
          "is_primary": true
        }
      ],
      "features": [
        {"id": 1, "feature": "Swimming Pool"},
        {"id": 2, "feature": "Gym"}
      ],
      "created_at": "2026-02-16T10:00:00Z",
      "updated_at": "2026-02-16T10:00:00Z"
    }
  ]
}
```

### Get Featured Properties
**GET** `/properties/featured/`

Response (200): Array of featured properties

### Get Promoted Properties
**GET** `/properties/promoted/`

Response (200): Array of promoted properties

### Create Property
**POST** `/properties/`

Headers:
```
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json
```

Request:
```json
{
  "title": "Modern 2BR Apartment",
  "description": "Beautiful modern apartment in Westlands...",
  "price": "8000000",
  "county": 1,
  "category": 1,
  "bedrooms": 2,
  "bathrooms": 2,
  "square_feet": "800"
}
```

Response (201): Created property object

### Get Property Details
**GET** `/properties/{id}/`

Response (200): Property object with all details

### Update Property
**PATCH** `/properties/{id}/`

Headers:
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Request: Same as create (partial fields allowed)

Response (200): Updated property object

### Delete Property
**DELETE** `/properties/{id}/`

Headers:
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Response (204): No content

### Toggle Promote Property
**POST** `/properties/{id}/toggle_promote/`

Headers:
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Response (200):
```json
{
  "is_promoted": true,
  "message": "Property promotion status updated"
}
```

### Increment Views
**POST** `/properties/{id}/increment_views/`

Response (200):
```json
{
  "views_count": 26
}
```

### Get My Properties
**GET** `/properties/my_properties/`

Headers:
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Response (200): Array of user's properties

## Property Inquiries

### Create Inquiry
**POST** `/properties/{property_id}/create_inquiry/`

Headers:
```
Content-Type: application/json
```

Request:
```json
{
  "property": 1,
  "visitor_name": "Jane Smith",
  "visitor_email": "jane@example.com",
  "visitor_phone": "254712345678",
  "message": "I'm interested in viewing this property"
}
```

Response (201):
```json
{
  "id": 1,
  "property": 1,
  "property_title": "Cozy 1BR Apartment",
  "visitor": null,
  "visitor_name": "Jane Smith",
  "visitor_email": "jane@example.com",
  "visitor_phone": "254712345678",
  "message": "I'm interested in viewing this property",
  "status": "pending",
  "created_at": "2026-02-16T10:00:00Z",
  "updated_at": "2026-02-16T10:00:00Z"
}
```

### List Inquiries
**GET** `/properties/inquiries/`

Headers:
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Query Parameters:
```
?property=1&status=pending&ordering=-created_at
```

Response (200): Array of inquiries (filtered for current user's permissions)

### Get Inquiry Details
**GET** `/properties/inquiries/{id}/`

Headers:
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Response (200): Inquiry object

### Update Inquiry Status
**PATCH** `/properties/inquiries/{id}/update_status/`

Headers:
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Request:
```json
{
  "status": "contacted"  // pending, contacted, scheduled, completed, declined
}
```

Response (200): Updated inquiry object

### Get My Inquiries
**GET** `/properties/inquiries/my_inquiries/`

Headers:
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Response (200): Array of user's inquiries

### Get Property Inquiries
**GET** `/properties/inquiries/property_inquiries/`

Headers:
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Response (200): Array of inquiries for user's properties

## Locations

### List Locations
**GET** `/properties/locations/`

Query Parameters:
```
?location_type=county&parent=1&search=Nairobi
```

Response (200): Array of locations

### Get Location Details
**GET** `/properties/locations/{id}/`

Response (200): Location object

## Categories

### List Categories
**GET** `/properties/categories/`

Response (200):
```json
[
  {
    "id": 1,
    "name": "Residential",
    "slug": "residential",
    "description": "Residential properties..."
  },
  {
    "id": 2,
    "name": "Commercial",
    "slug": "commercial",
    "description": "Commercial properties..."
  }
]
```

## Error Responses

### 400 Bad Request
```json
{
  "error": "Invalid request data",
  "details": {
    "field_name": ["error message"]
  }
}
```

### 401 Unauthorized
```json
{
  "error": "Invalid credentials"
}
```

### 403 Forbidden
```json
{
  "error": "You can only manage your own properties"
}
```

### 404 Not Found
```json
{
  "detail": "Not found."
}
```

### 500 Server Error
```json
{
  "error": "Internal server error"
}
```

## Filtering & Searching

### Common Query Parameters

- `ordering` - Sort by field (use `-` for descending): `-created_at`, `price`
- `search` - Full text search: `search=apartment`
- `page` - Pagination: `page=1`
- `page_size` - Results per page: `page_size=20`

### Property Filters

```
/properties/?county=1&status=available&category=1&is_featured=true&is_promoted=true
```

### Inquiry Filters

```
/properties/inquiries/?property=1&status=pending
```

## Rate Limiting

Currently no rate limiting. Will be added in production.

## CORS Configuration

The API is configured to accept requests from:
- `http://localhost:3000` (React dev server)
- `http://127.0.0.1:3000`
- Configurable via `.env` `CORS_ALLOWED_ORIGINS`

