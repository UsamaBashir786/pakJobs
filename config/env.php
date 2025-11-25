<?php
// config/env.php - Environment Variables Loader

class Env {
    private static $variables = [];
    private static $loaded = false;

    /**
     * Load environment variables from .env file
     */
    public static function load($path = null) {
        if (self::$loaded) {
            return;
        }

        if ($path === null) {
            $path = __DIR__ . '/../.env';
        }

        if (!file_exists($path)) {
            // Use default values if .env doesn't exist
            self::loadDefaults();
            self::$loaded = true;
            return;
        }

        $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);

        foreach ($lines as $line) {
            // Skip comments
            if (strpos(trim($line), '#') === 0) {
                continue;
            }

            // Parse line
            if (strpos($line, '=') !== false) {
                list($name, $value) = explode('=', $line, 2);
                $name = trim($name);
                $value = trim($value);

                // Remove quotes
                $value = trim($value, '"\'');

                // Store in array and environment
                self::$variables[$name] = $value;
                putenv("$name=$value");
                $_ENV[$name] = $value;
            }
        }

        self::$loaded = true;
    }

    /**
     * Get environment variable
     */
    public static function get($key, $default = null) {
        if (!self::$loaded) {
            self::load();
        }

        // Check custom variables first
        if (isset(self::$variables[$key])) {
            return self::$variables[$key];
        }

        // Check environment variables
        $value = getenv($key);
        if ($value !== false) {
            return $value;
        }

        // Check $_ENV
        if (isset($_ENV[$key])) {
            return $_ENV[$key];
        }

        return $default;
    }

    /**
     * Get as boolean
     */
    public static function getBool($key, $default = false) {
        $value = self::get($key, $default);
        
        if (is_bool($value)) {
            return $value;
        }

        $value = strtolower($value);
        return in_array($value, ['true', '1', 'yes', 'on'], true);
    }

    /**
     * Get as integer
     */
    public static function getInt($key, $default = 0) {
        return (int) self::get($key, $default);
    }

    /**
     * Load default values if .env doesn't exist
     */
    private static function loadDefaults() {
        $defaults = [
            'DB_HOST' => 'localhost',
            'DB_USERNAME' => 'root',
            'DB_PASSWORD' => '',
            'DB_DATABASE' => 'jobs_portal',
            'DB_CHARSET' => 'utf8mb4',
            'APP_ENV' => 'development',
            'APP_DEBUG' => 'true',
            'JWT_SECRET_KEY' => 'CHANGE_THIS_IN_PRODUCTION',
            'UPLOAD_MAX_SIZE' => '5242880',
            'ITEMS_PER_PAGE' => '20',
            'RATE_LIMIT_MAX_REQUESTS' => '100',
            'RATE_LIMIT_WINDOW' => '3600'
        ];

        foreach ($defaults as $key => $value) {
            self::$variables[$key] = $value;
            putenv("$key=$value");
            $_ENV[$key] = $value;
        }
    }

    /**
     * Check if variable exists
     */
    public static function has($key) {
        return self::get($key) !== null;
    }

    /**
     * Get all variables
     */
    public static function all() {
        if (!self::$loaded) {
            self::load();
        }
        return self::$variables;
    }
}

// Auto-load on include
Env::load();