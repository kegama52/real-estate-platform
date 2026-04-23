<?php
/**
 * M-Pesa Callback Configuration
 * 
 * Copy this file to config.php and update with your settings
 */

return [
    // Database Configuration
    'db_host' => 'localhost',
    'db_name' => 'realestate',
    'db_user' => 'root',
    'db_pass' => '',
    
    // For SQLite (development), leave db_* above as defaults
    // SQLite path will be used automatically if MySQL connection fails
    'use_sqlite_fallback' => true,
    
    // Django API URL for syncing (optional)
    'django_api_url' => 'http://localhost:8000/api',
    
    // Logging
    'log_path' => __DIR__ . '/logs/mpesa_callback.log',
    'log_level' => 'INFO', // DEBUG, INFO, WARNING, ERROR
    
    // SSL Verification (set to false for local testing with self-signed certs)
    'verify_ssl' => true,
    
    // IP Whitelist for callback source verification
    // Safaricom M-Pesa callback IPs (add more as needed)
    'allowed_ips' => [
        '196.201.214.200',
        '196.201.214.206',
        '127.0.0.1',
        '::1'
    ],
    
    // Enable IP verification in production
    'verify_source_ip' => false,
];
