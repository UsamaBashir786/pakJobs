<?php
// config/db.php - Database Connection with Error Handling

// Load environment variables
require_once __DIR__ . '/env.php';

class Database {
    private $host;
    private $username;
    private $password;
    private $database;
    public $conn;

    public function __construct() {
        // Load from environment variables
        $this->host = Env::get('DB_HOST', 'localhost');
        $this->username = Env::get('DB_USERNAME', 'root');
        $this->password = Env::get('DB_PASSWORD', '');
        $this->database = Env::get('DB_DATABASE', 'jobs_portal');

        $this->conn = new mysqli($this->host, $this->username, $this->password, $this->database);
        
        if($this->conn->connect_errno) {
            $this->logError("Database connection failed: " . $this->conn->connect_error);
            http_response_code(500);
            echo json_encode([
                "status" => false, 
                "message" => "Database connection failed"
            ]);
            exit;
        }
        
        $this->conn->set_charset("utf8mb4");
    }

    private function logError($message) {
        // Ensure logs directory exists
        $logDir = __DIR__ . '/../logs/';
        if (!is_dir($logDir)) {
            mkdir($logDir, 0755, true);
        }
        
        $log = date('Y-m-d H:i:s') . " - " . $message . "\n";
        file_put_contents($logDir . 'errors.log', $log, FILE_APPEND);
    }

    public function query($sql) {
        return $this->conn->query($sql);
    }

    public function prepare($sql) {
        return $this->conn->prepare($sql);
    }

    public function escape($string) {
        return $this->conn->real_escape_string($string);
    }

    public function lastInsertId() {
        return $this->conn->insert_id;
    }
}

// Create database instance
$db = new Database();
$conn = $db->conn;