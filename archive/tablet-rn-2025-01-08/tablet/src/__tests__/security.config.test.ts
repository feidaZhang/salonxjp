/**
 * Security Configuration Tests
 * Validates security settings and environment variable validation
 */

import {
  validateEnvironmentSecurity,
  getSecurityConfig,
  getProductionSafeError,
} from "../config/security.config";

// Mock environment variables for testing
const mockEnvVars = {
  EXPO_PUBLIC_SUPABASE_URL: "https://test.supabase.co",
  EXPO_PUBLIC_SUPABASE_ANON_KEY:
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test.signature",
  EXPO_PUBLIC_APP_ENV: "staging",
  EXPO_PUBLIC_APP_NAME: "SalonX Test",
  EXPO_PUBLIC_APP_VERSION: "1.0.0",
  EXPO_PUBLIC_DEBUG_MODE: "false",
  EXPO_PUBLIC_AUTH_BYPASS: "false",
  EXPO_PUBLIC_ENABLE_DEBUG_MENU: "false",
};

// Mock Constants
jest.mock("expo-constants", () => ({
  expoConfig: {
    extra: mockEnvVars,
  },
}));

describe("Security Configuration", () => {
  beforeEach(() => {
    // Clear process.env before each test
    Object.keys(process.env).forEach((key) => {
      if (
        key.startsWith("EXPO_PUBLIC_") ||
        key.includes("SECRET") ||
        key.includes("KEY")
      ) {
        delete process.env[key];
      }
    });

    // Set mock environment
    Object.entries(mockEnvVars).forEach(([key, value]) => {
      process.env[key] = value;
    });
  });

  describe("Environment Variable Validation", () => {
    it("should pass validation with correct environment variables", () => {
      const result = validateEnvironmentSecurity();

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
      console.log("✅ Environment validation passed");
    });

    it("should fail with missing required environment variables", () => {
      delete process.env.EXPO_PUBLIC_SUPABASE_URL;

      const result = validateEnvironmentSecurity();

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(
        "Missing required environment variable: EXPO_PUBLIC_SUPABASE_URL",
      );
      console.log("✅ Missing env var detection works");
    });

    it("should detect forbidden client-side secrets", () => {
      process.env.SUPABASE_SERVICE_ROLE_KEY = "dangerous-secret";

      const result = validateEnvironmentSecurity();

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(
        "CRITICAL SECURITY VIOLATION: SUPABASE_SERVICE_ROLE_KEY should not be in client environment",
      );
      console.log("✅ Forbidden secret detection works");
    });

    it("should enforce production security requirements", () => {
      process.env.EXPO_PUBLIC_APP_ENV = "production";
      process.env.EXPO_PUBLIC_DEBUG_MODE = "true";
      process.env.EXPO_PUBLIC_AUTH_BYPASS = "true";

      const result = validateEnvironmentSecurity();

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(
        "PRODUCTION SECURITY: DEBUG_MODE must be disabled in production",
      );
      expect(result.errors).toContain(
        "PRODUCTION SECURITY: AUTH_BYPASS must be disabled in production",
      );
      console.log("✅ Production security enforcement works");
    });

    it("should validate Supabase URL format", () => {
      process.env.EXPO_PUBLIC_SUPABASE_URL = "invalid-url";

      const result = validateEnvironmentSecurity();

      expect(result.warnings).toContain(
        "Supabase URL format appears non-standard",
      );
      console.log("✅ URL format validation works");
    });
  });

  describe("Security Configuration", () => {
    it("should return correct security configuration", () => {
      const config = getSecurityConfig();

      expect(config.isProduction).toBe(false);
      expect(config.isStaging).toBe(true);
      expect(config.isDevelopment).toBe(false);
      expect(config.debugMode).toBe(false);
      expect(config.authBypassEnabled).toBe(false);
      expect(config.supabaseUrl).toBe("https://test.supabase.co");
      console.log("✅ Security config structure correct");
    });
  });

  describe("Production Error Messages", () => {
    it("should sanitize error messages for production", () => {
      const sensitiveError =
        "Database connection failed: host password incorrect";
      const sanitizedError = getProductionSafeError(sensitiveError, false);

      expect(sanitizedError).toBe(
        "申し訳ございません、エラーが発生しました。しばらくしてから再度お試しください。",
      );
      expect(sanitizedError).not.toContain("password");
      console.log("✅ Error message sanitization works");
    });

    it("should preserve error messages in development", () => {
      const error = "Detailed debug information";
      const devError = getProductionSafeError(error, true);

      expect(devError).toBe("Detailed debug information");
      console.log("✅ Development error preservation works");
    });

    it("should handle network errors with Japanese messages", () => {
      const networkError = "Network timeout occurred";
      const message = getProductionSafeError(networkError, false);

      expect(message).toBe(
        "ネットワークエラーが発生しました。しばらくしてから再度お試しください。",
      );
      console.log("✅ Network error Japanese localization works");
    });
  });

  describe("Security Integration Tests", () => {
    it("should validate complete security setup for staging", () => {
      const validation = validateEnvironmentSecurity();
      const config = getSecurityConfig();

      // Should pass validation for staging environment
      expect(validation.valid).toBe(true);
      expect(config.isStaging).toBe(true);

      // Should have proper security settings for staging
      expect(config.debugMode).toBe(false);
      expect(config.authBypassEnabled).toBe(false);
      expect(config.enableDebugMenu).toBe(false);

      console.log("✅ Complete staging security validation passed");
    });

    it("should prevent production deployment with debug settings", () => {
      // Simulate production environment with debug enabled
      process.env.EXPO_PUBLIC_APP_ENV = "production";
      process.env.EXPO_PUBLIC_DEBUG_MODE = "true";

      const validation = validateEnvironmentSecurity();

      expect(validation.valid).toBe(false);
      expect(validation.errors).toContain(
        "PRODUCTION SECURITY: DEBUG_MODE must be disabled in production",
      );

      console.log("✅ Production deployment protection works");
    });
  });
});

console.log("🔒 Security configuration tests completed");
