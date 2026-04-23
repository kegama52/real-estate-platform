# PHP M-Pesa Callback Handler

This directory contains a standalone PHP webhook handler for processing M-Pesa payment callbacks. It can be used as an alternative to the Django callback handler or alongside it.

## Files

- [`mpesa_callback.php`](mpesa_callback.php) - Main callback handler script
- [`mpesa_callback_config.php`](mpesa_callback_config.php) - Configuration file
- [`logs/`](logs/) - Directory for callback logs

## Setup

### 1. Configure the Callback

Edit `mpesa_callback_config.php` or set environment variables:

```php
// mpesa_callback_config.php
return [
    'db_host' => 'localhost',
    'db_name' => 'realestate',
    'db_user' => 'your_db_user',
    'db_pass' => 'your_db_password',
    'django_api_url' => 'http://localhost:8000/api',
    'log_path' => __DIR__ . '/logs/mpesa_callback.log',
    'verify_ssl' => true,
    'verify_source_ip' => true, // Enable in production
];
```

Or use environment variables:

```bash
export DB_HOST=localhost
export DB_NAME=realestate
export DB_USER=root
export DB_PASS=your_password
export DJANGO_API_URL=http://your-domain.com/api
export VERIFY_SSL=true
```

### 2. Web Server Configuration

#### Apache (.htaccess)
```apache
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteCond %{REQUEST_URI} ^/api/payments/mpesa/callback/$
    RewriteRule ^api/payments/mpesa/callback/$ /payments/mpesa_callback.php [L]
</IfModule>

# Or use Directory directive in vhost
<Directory "/var/www/html/payments">
    <Files "mpesa_callback.php">
        Require all granted
    </Files>
</Directory>
```

#### Nginx
```nginx
location ~ ^/api/payments/mpesa/callback/ {
    alias /path/to/backend/payments/mpesa_callback.php;
    fastcgi_pass unix:/var/run/php/php-fpm.sock;
    fastcgi_param SCRIPT_FILENAME $request_filename;
    include fastcgi_params;
}
```

### 3. Update M-Pesa Callback URL

Set the callback URL in your M-Pesa Daraja API configuration:
```
https://your-domain.com/api/payments/mpesa/callback/
```

Or if using the PHP script directly:
```
https://your-domain.com/payments/mpesa_callback.php
```

## Features

### Dual Database Support
- Connects to MySQL/PostgreSQL for production
- Falls back to SQLite for development
- Syncs with Django backend via webhook

### Security
- IP address whitelist (configurable)
- SSL verification (configurable)
- Input validation and sanitization

### Logging
- All callbacks are logged to `logs/mpesa_callback.log`
- Separate log levels: DEBUG, INFO, WARNING, ERROR

### Django Sync
- Automatically syncs transaction status with Django
- Updates both databases simultaneously
- Falls back gracefully if Django is unavailable

## API Endpoint

**POST** `/payments/mpesa_callback.php`

M-Pesa sends callbacks to this endpoint when payments complete.

### Expected Payload
```json
{
    "Result": {
        "ResultCode": 0,
        "ResultDesc": "The service request has been processed successfully.",
        "ConversationID": "AG_xxx",
        "OriginatorConversationID": "xxx",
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

### Response
```json
{
    "ResultCode": 0,
    "ResultDesc": "Accepted"
}
```

## Testing

### Local Testing with cURL
```bash
curl -X POST http://localhost/payments/mpesa_callback.php \
  -H "Content-Type: application/json" \
  -d '{
    "Result": {
        "ResultCode": 0,
        "ResultDesc": "Success",
        "ConversationID": "test_123",
        "ResultParameters": {
            "ResultParameter": [
                {"Key": "Amount", "Value": 1000},
                {"Key": "MpesaReceiptNumber", "Value": "TEST123"},
                {"Key": "PhoneNumber", "Value": "254712345678"}
            ]
        }
    }
  }'
```

### PHP Built-in Server
```bash
cd /path/to/backend/payments
php -S localhost:8080
# Then POST to http://localhost:8080/mpesa_callback.php
```

## Troubleshooting

### Callback Not Received
1. Check M-Pesa Daraja portal for callback configuration
2. Verify your server is accessible from the internet
3. Check SSL certificate is valid
4. Review logs in `logs/mpesa_callback.log`

### Database Not Updating
1. Verify database credentials in config
2. Check database server is running
3. Ensure `payments_mpesatransaction` table exists
4. Check Django database matches expected schema

### Django Not Syncing
1. Verify `django_api_url` is correct
2. Check Django server is running
3. Ensure `/api/payments/mpesa/webhook/` endpoint exists
4. Check Django logs for webhook errors

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Safaricom M-Pesa                          │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼ POST /callback/
┌─────────────────────────────────────────────────────────────┐
│              PHP Callback Handler                            │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  1. Validate Request                                  │   │
│  │  2. Parse Callback Data                               │   │
│  │  3. Update PHP Database (optional)                   │   │
│  │  4. Sync with Django Backend                          │   │
│  │  5. Return Response                                   │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                    │                    │
                    ▼                    ▼
        ┌──────────────────┐  ┌──────────────────────┐
        │   MySQL/Postgres  │  │   Django Backend      │
        │  (if configured)  │  │  (Always synced)      │
        └──────────────────┘  └──────────────────────┘
```

## Comparison: PHP vs Django Callback

| Feature | PHP Handler | Django Handler |
|---------|-------------|----------------|
| Setup Complexity | Medium | Low |
| Database Access | Direct | ORM |
| Django Sync | Optional | Native |
| Performance | Fast | Fast |
| Flexibility | High | Medium |
| Dependencies | PDO | Django |

Use the PHP handler when:
- You need to process callbacks outside Django
- You want to decouple payment processing
- You need custom PHP integrations
- You're migrating from PHP to Django

Use the Django handler when:
- You want simpler setup
- You prefer Django ORM for all data access
- You're not familiar with PHP
