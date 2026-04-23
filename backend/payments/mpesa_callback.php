<?php
/**
 * M-Pesa Callback Handler (PHP)
 * 
 * Processes payment callbacks from Safaricom Daraja API
 * Can be used standalone or alongside Django backend
 * 
 * @version 1.0.0
 * @author Real Estate Platform
 * 
 * Usage:
 *   - Configure in mpesa_callback_config.php or via environment variables
 *   - Set as callback URL in M-Pesa Daraja API
 *   - Ensure this file is served over HTTPS in production
 */

// Load configuration from config file if it exists
$configFile = __DIR__ . '/mpesa_callback_config.php';
$defaultConfig = [
    'db_host' => 'localhost',
    'db_name' => 'realestate',
    'db_user' => 'root',
    'db_pass' => '',
    'use_sqlite_fallback' => true,
    'django_api_url' => 'http://localhost:8000/api',
    'log_path' => __DIR__ . '/logs/mpesa_callback.log',
    'log_level' => 'INFO',
    'verify_ssl' => true,
    'allowed_ips' => ['196.201.214.200', '196.201.214.206', '127.0.0.1', '::1'],
    'verify_source_ip' => false,
];

if (file_exists($configFile)) {
    $fileConfig = require $configFile;
    $config = array_merge($defaultConfig, $fileConfig);
} else {
    $config = $defaultConfig;
}

// Override with environment variables if set
$config['db_host'] = getenv('DB_HOST') ?: $config['db_host'];
$config['db_name'] = getenv('DB_NAME') ?: $config['db_name'];
$config['db_user'] = getenv('DB_USER') ?: $config['db_user'];
$config['db_pass'] = getenv('DB_PASS') ?: $config['db_pass'];
$config['django_api_url'] = getenv('DJANGO_API_URL') ?: $config['django_api_url'];
$config['log_path'] = getenv('LOG_PATH') ?: $config['log_path'];
$config['verify_ssl'] = getenv('VERIFY_SSL') !== 'false' ? true : $config['verify_ssl'];

// Enable error logging
error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('log_errors', 1);

/**
 * Logger class for consistent logging
 */
class Logger {
    private $logPath;
    
    public function __construct($logPath) {
        $this->logPath = $logPath;
        $logDir = dirname($logPath);
        if (!is_dir($logDir)) {
            mkdir($logDir, 0755, true);
        }
    }
    
    public function info($message, $context = []) {
        $this->log('INFO', $message, $context);
    }
    
    public function error($message, $context = []) {
        $this->log('ERROR', $message, $context);
    }
    
    public function warning($message, $context = []) {
        $this->log('WARNING', $message, $context);
    }
    
    private function log($level, $message, $context) {
        $timestamp = date('Y-m-d H:i:s');
        $contextStr = !empty($context) ? ' ' . json_encode($context) : '';
        $logEntry = "[{$timestamp}] [{$level}] {$message}{$contextStr}\n";
        file_put_contents($this->logPath, $logEntry, FILE_APPEND);
    }
}

$logger = new Logger($config['log_path']);

/**
 * Database connection for SQLite (used in development)
 * Can be extended to support PostgreSQL/MySQL for production
 */
class Database {
    private $pdo;
    private $config;
    
    public function __construct($config) {
        $this->config = $config;
    }
    
    public function connect() {
        try {
            $dsn = "mysql:host={$this->config['db_host']};dbname={$this->config['db_name']};charset=utf8mb4";
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ];
            $this->pdo = new PDO($dsn, $this->config['db_user'], $this->config['db_pass'], $options);
            return true;
        } catch (PDOException $e) {
            // If MySQL connection fails, try SQLite (development mode)
            try {
                $dbPath = __DIR__ . '/db.sqlite3';
                $this->pdo = new PDO("sqlite:{$dbPath}");
                $this->pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
                return true;
            } catch (PDOException $e2) {
                return false;
            }
        }
    }
    
    public function getPdo() {
        return $this->pdo;
    }
}

/**
 * M-Pesa Callback Processor
 */
class MpesaCallbackHandler {
    private $db;
    private $logger;
    private $config;
    
    public function __construct($db, $logger, $config) {
        $this->db = $db;
        $this->logger = $logger;
        $this->config = $config;
    }
    
    /**
     * Process the incoming M-Pesa callback
     */
    public function handleCallback($callbackData) {
        $this->logger->info('M-Pesa callback received', $callbackData);
        
        // Extract result data
        $result = isset($callbackData['Result']) ? $callbackData['Result'] : [];
        $resultCode = isset($result['ResultCode']) ? (int)$result['ResultCode'] : -1;
        $resultDesc = isset($result['ResultDesc']) ? $result['ResultDesc'] : '';
        
        $this->logger->info("Processing callback - ResultCode: {$resultCode}");
        
        // Extract transaction identifiers
        $checkoutRequestId = $this->extractCheckoutRequestId($result, $callbackData);
        
        if ($resultCode === 0) {
            return $this->handleSuccessfulPayment($result, $checkoutRequestId);
        } else {
            return $this->handleFailedPayment($result, $resultCode, $resultDesc, $checkoutRequestId);
        }
    }
    
    /**
     * Extract CheckoutRequestID from various callback structures
     */
    private function extractCheckoutRequestId($result, $callbackData) {
        // Try different possible locations for CheckoutRequestID
        if (!empty($result['CheckoutRequestID'])) {
            return $result['CheckoutRequestID'];
        }
        
        if (isset($callbackData['Body']['stkCallback']['CheckoutRequestID'])) {
            return $callbackData['Body']['stkCallback']['CheckoutRequestID'];
        }
        
        if (isset($result['ConversationID'])) {
            return $result['ConversationID'];
        }
        
        return null;
    }
    
    /**
     * Handle successful payment
     */
    private function handleSuccessfulPayment($result, $checkoutRequestId) {
        // Extract parameters
        $parameters = $this->extractParameters($result);
        
        $mpesaReceiptNumber = isset($parameters['MpesaReceiptNumber']) ? $parameters['MpesaReceiptNumber'] : '';
        $amount = isset($parameters['Amount']) ? $parameters['Amount'] : 0;
        $phoneNumber = isset($parameters['PhoneNumber']) ? $parameters['PhoneNumber'] : '';
        $transactionDate = isset($parameters['TransactionDate']) ? $parameters['TransactionDate'] : '';
        
        $this->logger->info('Processing successful payment', [
            'checkout_request_id' => $checkoutRequestId,
            'receipt_number' => $mpesaReceiptNumber,
            'amount' => $amount
        ]);
        
        // Find and update the transaction in database
        if ($checkoutRequestId) {
            $this->updateTransactionSuccess($checkoutRequestId, $mpesaReceiptNumber, $result);
        }
        
        // Optionally sync with Django backend
        $this->syncWithDjangoBackend($checkoutRequestId, 'completed', [
            'mpesa_receipt' => $mpesaReceiptNumber,
            'amount' => $amount,
            'phone_number' => $phoneNumber,
            'transaction_date' => $transactionDate
        ]);
        
        return [
            'status' => 'success',
            'ResultCode' => 0,
            'ResultDesc' => 'Accepted'
        ];
    }
    
    /**
     * Handle failed payment
     */
    private function handleFailedPayment($result, $resultCode, $resultDesc, $checkoutRequestId) {
        $this->logger->warning('Payment failed', [
            'checkout_request_id' => $checkoutRequestId,
            'result_code' => $resultCode,
            'result_desc' => $resultDesc
        ]);
        
        // Update transaction status in database
        if ($checkoutRequestId) {
            $this->updateTransactionFailed($checkoutRequestId, $resultCode, $resultDesc);
        }
        
        // Optionally sync with Django backend
        $this->syncWithDjangoBackend($checkoutRequestId, 'failed', [
            'result_code' => $resultCode,
            'result_desc' => $resultDesc
        ]);
        
        return [
            'status' => 'success',
            'ResultCode' => 0,
            'ResultDesc' => 'Accepted'
        ];
    }
    
    /**
     * Extract parameters from ResultParameters array
     */
    private function extractParameters($result) {
        $parameters = [];
        
        if (isset($result['ResultParameters']['ResultParameter'])) {
            foreach ($result['ResultParameters']['ResultParameter'] as $param) {
                $key = isset($param['Key']) ? $param['Key'] : '';
                $value = isset($param['Value']) ? $param['Value'] : '';
                $parameters[$key] = $value;
            }
        }
        
        return $parameters;
    }
    
    /**
     * Update transaction as successful in database
     */
    private function updateTransactionSuccess($checkoutRequestId, $mpesaReceiptNumber, $result) {
        $pdo = $this->db->getPdo();
        
        if (!$pdo) {
            $this->logger->error('Database connection not available');
            return false;
        }
        
        try {
            // Check if using SQLite or MySQL
            $isSqlite = strpos($pdo->getAttribute(PDO::ATTR_DRIVER_NAME), 'sqlite') !== false;
            
            if ($isSqlite) {
                $sql = "UPDATE payments_mpesatransaction 
                        SET status = 'completed', 
                            mpesa_receipt_number = :receipt,
                            result_code = '0',
                            result_description = 'Payment successful',
                            completed_at = datetime('now')
                        WHERE checkout_request_id = :checkout_id
                        AND status = 'pending'";
            } else {
                $sql = "UPDATE payments_mpesatransaction 
                        SET status = 'completed', 
                            mpesa_receipt_number = :receipt,
                            result_code = '0',
                            result_description = 'Payment successful',
                            completed_at = NOW()
                        WHERE checkout_request_id = :checkout_id
                        AND status = 'pending'";
            }
            
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                ':receipt' => $mpesaReceiptNumber,
                ':checkout_id' => $checkoutRequestId
            ]);
            
            $affectedRows = $stmt->rowCount();
            $this->logger->info("Transaction updated successfully. Rows affected: {$affectedRows}");
            
            return $affectedRows > 0;
            
        } catch (PDOException $e) {
            $this->logger->error('Database update error: ' . $e->getMessage());
            return false;
        }
    }
    
    /**
     * Update transaction as failed in database
     */
    private function updateTransactionFailed($checkoutRequestId, $resultCode, $resultDesc) {
        $pdo = $this->db->getPdo();
        
        if (!$pdo) {
            $this->logger->error('Database connection not available');
            return false;
        }
        
        try {
            $isSqlite = strpos($pdo->getAttribute(PDO::ATTR_DRIVER_NAME), 'sqlite') !== false;
            
            if ($isSqlite) {
                $sql = "UPDATE payments_mpesatransaction 
                        SET status = 'failed', 
                            result_code = :result_code,
                            result_description = :result_desc,
                            completed_at = datetime('now')
                        WHERE checkout_request_id = :checkout_id
                        AND status = 'pending'";
            } else {
                $sql = "UPDATE payments_mpesatransaction 
                        SET status = 'failed', 
                            result_code = :result_code,
                            result_description = :result_desc,
                            completed_at = NOW()
                        WHERE checkout_request_id = :checkout_id
                        AND status = 'pending'";
            }
            
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                ':result_code' => (string)$resultCode,
                ':result_desc' => $resultDesc,
                ':checkout_id' => $checkoutRequestId
            ]);
            
            $affectedRows = $stmt->rowCount();
            $this->logger->info("Failed transaction updated. Rows affected: {$affectedRows}");
            
            return $affectedRows > 0;
            
        } catch (PDOException $e) {
            $this->logger->error('Database update error: ' . $e->getMessage());
            return false;
        }
    }
    
    /**
     * Sync transaction status with Django backend
     */
    private function syncWithDjangoBackend($checkoutRequestId, $status, $data = []) {
        if (empty($this->config['django_api_url'])) {
            return false;
        }
        
        try {
            $url = rtrim($this->config['django_api_url'], '/') . '/payments/mpesa/webhook/';
            
            $payload = json_encode([
                'checkout_request_id' => $checkoutRequestId,
                'status' => $status,
                'data' => $data
            ]);
            
            $ch = curl_init($url);
            curl_setopt_array($ch, [
                CURLOPT_POST => true,
                CURLOPT_POSTFIELDS => $payload,
                CURLOPT_HTTPHEADER => [
                    'Content-Type: application/json',
                    'Content-Length: ' . strlen($payload)
                ],
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_SSL_VERIFYPEER => $this->config['verify_ssl'],
                CURLOPT_TIMEOUT => 10
            ]);
            
            $response = curl_exec($ch);
            $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            $error = curl_error($ch);
            curl_close($ch);
            
            if ($httpCode >= 200 && $httpCode < 300) {
                $this->logger->info('Django backend sync successful');
                return true;
            } else {
                $this->logger->warning('Django backend sync failed', [
                    'http_code' => $httpCode,
                    'response' => $response,
                    'error' => $error
                ]);
                return false;
            }
            
        } catch (Exception $e) {
            $this->logger->error('Django backend sync error: ' . $e->getMessage());
            return false;
        }
    }
}

// Main execution
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

// Only accept callbacks from M-Pesa IP addresses (Safaricom ranges)
$allowed_ips = $config['allowed_ips'];
$verify_source_ip = $config['verify_source_ip'];

$client_ip = $_SERVER['REMOTE_ADDR'] ?? '';

// IP verification (enable in production by setting verify_source_ip = true)
if ($verify_source_ip && !in_array($client_ip, $allowed_ips)) {
    $logger->warning('Blocked callback from unauthorized IP', ['ip' => $client_ip]);
    http_response_code(403);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Forbidden']);
    exit;
}

// Get callback data
$rawInput = file_get_contents('php://input');
$callbackData = json_decode($rawInput, true);

if (json_last_error() !== JSON_ERROR_NONE) {
    $logger->error('Invalid JSON received', ['raw' => $rawInput]);
    http_response_code(400);
    header('Content-Type: application/json');
    echo json_encode([
        'ResultCode' => 1,
        'ResultDesc' => 'Invalid JSON payload'
    ]);
    exit;
}

// Process the callback
$db = new Database($config);
$db->connect();

$handler = new MpesaCallbackHandler($db, $logger, $config);
$result = $handler->handleCallback($callbackData);

// M-Pesa expects a 200 response with ResultCode 0
http_response_code(200);
header('Content-Type: application/json');
echo json_encode([
    'ResultCode' => $result['ResultCode'],
    'ResultDesc' => $result['ResultDesc']
]);

$logger->info('Callback processed', $result);
exit;
