/**
 * Security Configuration and Validation
 * Ensures proper environment setup and prevents security vulnerabilities
 */

import Constants from "expo-constants";

/**
 * Critical environment variables that must be present
 */
const REQUIRED_ENV_VARS = [
  "EXPO_PUBLIC_SUPABASE_URL",
  "EXPO_PUBLIC_SUPABASE_ANON_KEY",
  "EXPO_PUBLIC_APP_ENV",
  "EXPO_PUBLIC_APP_NAME",
  "EXPO_PUBLIC_APP_VERSION",
] as const;

/**
 * Environment variables that should NOT be present in client-side environment
 */
const FORBIDDEN_CLIENT_VARS = [
  "SUPABASE_SERVICE_ROLE_KEY",
  "SUPABASE_JWT_SECRET",
  "SERVICE_ROLE_KEY",
  "JWT_SECRET",
  "DATABASE_PASSWORD",
  "PRIVATE_KEY",
  "SECRET_KEY",
] as const;

/**
 * Production security requirements
 */
const PRODUCTION_SECURITY_REQUIREMENTS = {
  DEBUG_MODE: false,
  AUTH_BYPASS: false,
  ENABLE_DEBUG_MENU: false,
  MOCK_DATA: false,
} as const;

/**
 * Security configuration interface
 */
export interface SecurityConfig {
  isProduction: boolean;
  isDevelopment: boolean;
  isStaging: boolean;
  debugMode: boolean;
  authBypassEnabled: boolean;
  enableDebugMenu: boolean;
  mockDataEnabled: boolean;
  supabaseUrl: string;
  supabaseAnonKey: string;
  appVersion: string;
}

/**
 * Get environment variable safely
 */
function getEnvVar(name: string): string | undefined {
  return Constants.expoConfig?.extra?.[name] || process.env[name];
}

/**
 * Get boolean environment variable safely
 */
function getBooleanEnvVar(name: string, defaultValue = false): boolean {
  const value = getEnvVar(name);
  if (value === undefined) return defaultValue;
  return value === "true" || value === "1" || value === "yes";
}

/**
 * Validate environment variables for security
 */
export function validateEnvironmentSecurity(): {
  valid: boolean;
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check required environment variables
  for (const varName of REQUIRED_ENV_VARS) {
    if (!getEnvVar(varName)) {
      errors.push(`Missing required environment variable: ${varName}`);
    }
  }

  // Check for forbidden client-side variables
  for (const varName of FORBIDDEN_CLIENT_VARS) {
    if (getEnvVar(varName)) {
      errors.push(
        `CRITICAL SECURITY VIOLATION: ${varName} should not be in client environment`,
      );
    }
  }

  // Get app environment
  const appEnv = getEnvVar("EXPO_PUBLIC_APP_ENV")?.toLowerCase();
  const isProduction = appEnv === "production";

  // Production security checks
  if (isProduction) {
    if (getBooleanEnvVar("EXPO_PUBLIC_DEBUG_MODE", false)) {
      errors.push(
        "PRODUCTION SECURITY: DEBUG_MODE must be disabled in production",
      );
    }

    if (getBooleanEnvVar("EXPO_PUBLIC_AUTH_BYPASS", false)) {
      errors.push(
        "PRODUCTION SECURITY: AUTH_BYPASS must be disabled in production",
      );
    }

    if (getBooleanEnvVar("EXPO_PUBLIC_ENABLE_DEBUG_MENU", false)) {
      errors.push(
        "PRODUCTION SECURITY: DEBUG_MENU must be disabled in production",
      );
    }

    if (getBooleanEnvVar("EXPO_PUBLIC_MOCK_DATA", false)) {
      warnings.push(
        "PRODUCTION WARNING: MOCK_DATA should be disabled in production",
      );
    }
  }

  // Validate Supabase URL format
  const supabaseUrl = getEnvVar("EXPO_PUBLIC_SUPABASE_URL");
  if (
    supabaseUrl &&
    !supabaseUrl.match(/^https:\/\/[a-zA-Z0-9-]+\.supabase\.co$/)
  ) {
    warnings.push("Supabase URL format appears non-standard");
  }

  // Validate anon key format (should be a JWT)
  const anonKey = getEnvVar("EXPO_PUBLIC_SUPABASE_ANON_KEY");
  if (
    anonKey &&
    !anonKey.match(/^eyJ[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/)
  ) {
    errors.push("Supabase anon key appears to be in wrong format");
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Get security configuration
 */
export function getSecurityConfig(): SecurityConfig {
  const appEnv =
    getEnvVar("EXPO_PUBLIC_APP_ENV")?.toLowerCase() || "development";

  return {
    isProduction: appEnv === "production",
    isDevelopment: appEnv === "development",
    isStaging: appEnv === "staging",
    debugMode: getBooleanEnvVar("EXPO_PUBLIC_DEBUG_MODE", false),
    authBypassEnabled: getBooleanEnvVar("EXPO_PUBLIC_AUTH_BYPASS", false),
    enableDebugMenu: getBooleanEnvVar("EXPO_PUBLIC_ENABLE_DEBUG_MENU", false),
    mockDataEnabled: getBooleanEnvVar("EXPO_PUBLIC_MOCK_DATA", false),
    supabaseUrl: getEnvVar("EXPO_PUBLIC_SUPABASE_URL") || "",
    supabaseAnonKey: getEnvVar("EXPO_PUBLIC_SUPABASE_ANON_KEY") || "",
    appVersion: getEnvVar("EXPO_PUBLIC_APP_VERSION") || "1.0.0",
  };
}

/**
 * Initialize security validation on app startup
 */
export function initializeSecurity(): void {
  const validation = validateEnvironmentSecurity();
  const config = getSecurityConfig();

  // Log security status
  console.log("🔒 Security Configuration Initialized");
  console.log(`📱 App Environment: ${getEnvVar("EXPO_PUBLIC_APP_ENV")}`);
  console.log(`🏗️ App Version: ${config.appVersion}`);

  // Handle validation errors
  if (validation.errors.length > 0) {
    console.error("🚨 SECURITY VALIDATION FAILED:");
    validation.errors.forEach((error) => console.error(`❌ ${error}`));

    if (config.isProduction) {
      throw new Error(
        "Critical security validation failed - cannot start in production mode",
      );
    }
  }

  // Handle validation warnings
  if (validation.warnings.length > 0) {
    console.warn("⚠️ Security Warnings:");
    validation.warnings.forEach((warning) => console.warn(`⚠️ ${warning}`));
  }

  // Log security features status
  if (config.debugMode) console.warn("🐛 Debug mode enabled");
  if (config.authBypassEnabled) console.warn("🔓 Auth bypass enabled");
  if (config.enableDebugMenu) console.warn("🛠️ Debug menu enabled");
  if (config.mockDataEnabled) console.warn("🎭 Mock data enabled");

  // Success message
  if (validation.valid) {
    console.log("✅ Security validation passed");
  } else {
    console.warn("⚠️ Security validation completed with issues");
  }
}

/**
 * Production error message sanitizer
 */
export function getProductionSafeError(
  error: string,
  isDev: boolean = false,
): string {
  if (isDev) return error;

  // Generic error messages for production to avoid information disclosure
  if (
    error.includes("network") ||
    error.includes("fetch") ||
    error.includes("timeout")
  ) {
    return "ネットワークエラーが発生しました。しばらくしてから再度お試しください。";
  }

  if (
    error.includes("auth") ||
    error.includes("login") ||
    error.includes("permission")
  ) {
    return "ログインエラーが発生しました。認証情報をご確認ください。";
  }

  if (
    error.includes("database") ||
    error.includes("query") ||
    error.includes("sql")
  ) {
    return "データベースエラーが発生しました。サポートにお問い合わせください。";
  }

  return "申し訳ございません、エラーが発生しました。しばらくしてから再度お試しください。";
}

/**
 * Security headers for API requests
 */
export function getSecurityHeaders(): Record<string, string> {
  const config = getSecurityConfig();

  return {
    "X-Client-Version": config.appVersion,
    "X-Client-Environment": getEnvVar("EXPO_PUBLIC_APP_ENV") || "unknown",
    "X-Client-Type": "tablet-pos",
    "X-Security-Mode": config.isProduction ? "production" : "development",
    // No sensitive information in headers
    "Cache-Control": "no-store, no-cache, must-revalidate",
    Pragma: "no-cache",
  };
}

export default {
  validateEnvironmentSecurity,
  getSecurityConfig,
  initializeSecurity,
  getProductionSafeError,
  getSecurityHeaders,
};
