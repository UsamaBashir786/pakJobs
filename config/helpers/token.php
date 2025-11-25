<?php
// helpers/token.php - Secure JWT-like Token System

// Load environment variables
require_once __DIR__ . '/../config/env.php';

class Token {
    private static function getSecret() {
        return Env::get('JWT_SECRET_KEY', 'YOUR_SECRET_KEY_CHANGE_THIS_IN_PRODUCTION_2024');
    }

    /**
     * Generate secure token with HMAC signature
     */
    public static function generate($userId, $role = 'user') {
        $expiry = Env::getInt('TOKEN_EXPIRY', 604800); // Default 7 days
        
        $payload = json_encode([
            "uid" => $userId,
            "role" => $role,
            "iat" => time(),
            "exp" => time() + $expiry
        ]);
        
        $signature = hash_hmac('sha256', $payload, self::getSecret());
        $token = base64_encode($payload . '.' . $signature);
        
        return $token;
    }

    /**
     * Verify and decode token
     */
    public static function verify($token) {
        if (!$token) {
            return false;
        }

        try {
            $decoded = base64_decode($token);
            $parts = explode('.', $decoded);
            
            if (count($parts) !== 2) {
                return false;
            }

            [$payload, $signature] = $parts;
            
            // Verify signature
            $expectedSignature = hash_hmac('sha256', $payload, self::getSecret());
            
            if (!hash_equals($expectedSignature, $signature)) {
                return false;
            }

            $data = json_decode($payload, true);

            // Check expiration
            if (!$data || $data['exp'] < time()) {
                return false;
            }

            return $data;
        } catch (Exception $e) {
            return false;
        }
    }

    /**
     * Extract token from Authorization header
     */
    public static function getFromHeader() {
        $headers = getallheaders();
        $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';
        
        // Support "Bearer TOKEN" format
        if (strpos($authHeader, 'Bearer ') === 0) {
            return substr($authHeader, 7);
        }
        
        return $authHeader;
    }

    /**
     * Refresh token (extend expiration)
     */
    public static function refresh($token) {
        $data = self::verify($token);
        
        if (!$data) {
            return false;
        }

        return self::generate($data['uid'], $data['role']);
    }
}