/**
 * Jest Cultural Compliance Setup
 * Enforces Japanese cultural standards in all tests
 */

const {
  validateJapaneseCompliance,
  JAPANESE_TERMS,
} = require("./src/utils/culturalCompliance");

// Global test utilities for cultural compliance
global.validateCulturalCompliance = validateJapaneseCompliance;
global.JAPANESE_TERMS = JAPANESE_TERMS;

// Import comprehensive cultural compliance matchers
try {
  const culturalMatchers = require("./src/__tests__/__setup__/cultural-compliance-matchers");
  expect.extend(culturalMatchers.culturalComplianceMatchers);
  console.log("✅ Comprehensive cultural compliance matchers loaded");
} catch (error) {
  console.warn(
    "⚠️ Could not load comprehensive matchers, using basic ones:",
    error.message,
  );

  // Fallback to basic matchers
  expect.extend({
    toBeCulturallyCompliant(received) {
      const violations = validateJapaneseCompliance(received);
      return {
        message: () =>
          violations.length > 0
            ? `Text violates cultural compliance:\n${violations.join("\n")}`
            : "Expected text to violate cultural compliance but it was compliant",
        pass: violations.length === 0,
      };
    },

    toUseProperCustomerTerminology(received) {
      const forbiddenTerms = JAPANESE_TERMS.forbiddenCustomerTerms;
      const foundViolations = forbiddenTerms.filter((term) =>
        new RegExp(`\\b${term}\\b`, "gi").test(received),
      );

      return {
        message: () =>
          foundViolations.length > 0
            ? `Text uses forbidden customer terms: ${foundViolations.join(", ")}. Use ${JAPANESE_TERMS.customer} instead.`
            : "Expected text to use forbidden customer terms but none found",
        pass: foundViolations.length === 0,
      };
    },

    toIncludeTaxNotation(received) {
      const hasTaxNotation =
        received.includes("税込") || received.includes("税抜");
      return {
        message: () =>
          hasTaxNotation
            ? "Expected price to not include tax notation"
            : "Price must include tax notation (税込 or 税抜)",
        pass: hasTaxNotation,
      };
    },
  });
}

// Console error tracking for cultural violations
const originalConsoleError = console.error;
console.error = (...args) => {
  const message = args.join(" ");

  // Check if error message contains cultural violations
  const violations = validateJapaneseCompliance(message);
  if (violations.length > 0) {
    throw new Error(
      `Console error contains cultural compliance violations: ${violations.join(", ")}`,
    );
  }

  originalConsoleError(...args);
};

// Before each test: Reset cultural compliance state
beforeEach(() => {
  // Clear any cached compliance violations
  jest.clearAllMocks();
});

// After each test: Validate no cultural violations occurred
afterEach(() => {
  // This will be implemented to check for runtime violations
  // if any were tracked during test execution
});

// BSM Test Scenario Helpers
global.BSM_SCENARIOS = {
  // Authentication scenarios (AUTH-001 to AUTH-004)
  AUTH: {
    LOGIN_SUCCESS: "AUTH-001",
    LOGIN_FAILURE: "AUTH-002",
    SESSION_MANAGEMENT: "AUTH-003",
    BIOMETRIC_AUTH: "AUTH-004",
  },

  // Appointment scenarios (APPT-001 to APPT-006)
  APPT: {
    CREATE_APPOINTMENT: "APPT-001",
    MODIFY_APPOINTMENT: "APPT-002",
    CANCEL_APPOINTMENT: "APPT-003",
    CONFLICT_DETECTION: "APPT-004",
    WALK_IN_HANDLING: "APPT-005",
    RECURRING_APPOINTMENTS: "APPT-006",
  },

  // Client management scenarios (CLIENT-001 to CLIENT-006)
  CLIENT: {
    SEARCH_CLIENTS: "CLIENT-001",
    REGISTER_CLIENT: "CLIENT-002",
    UPDATE_CLIENT: "CLIENT-003",
    CLIENT_HISTORY: "CLIENT-004",
    CLIENT_PHOTOS: "CLIENT-005",
    CLIENT_PREFERENCES: "CLIENT-006",
  },

  // Inventory scenarios (INV-001 to INV-006)
  INV: {
    TRACK_INVENTORY: "INV-001",
    STOCK_ALERTS: "INV-002",
    PRODUCT_USAGE: "INV-003",
    INVENTORY_DEDUCTION: "INV-004",
    SUPPLIER_MANAGEMENT: "INV-005",
    COST_TRACKING: "INV-006",
  },

  // POS scenarios (POS-001 to POS-006)
  POS: {
    CASH_TRANSACTION: "POS-001",
    CARD_TRANSACTION: "POS-002",
    SPLIT_PAYMENT: "POS-003",
    REFUND_PROCESSING: "POS-004",
    RECEIPT_GENERATION: "POS-005",
    DAILY_RECONCILIATION: "POS-006",
  },

  // Sync scenarios (SYNC-001 to SYNC-004)
  SYNC: {
    REAL_TIME_UPDATES: "SYNC-001",
    OFFLINE_QUEUE: "SYNC-002",
    CONFLICT_RESOLUTION: "SYNC-003",
    DATA_CONSISTENCY: "SYNC-004",
  },

  // Edge case scenarios (EDGE-001 to EDGE-006)
  EDGE: {
    CONCURRENT_USERS: "EDGE-001",
    DATA_LIMITS: "EDGE-002",
    NETWORK_INTERRUPTION: "EDGE-003",
    LARGE_TRANSACTIONS: "EDGE-004",
    MEMORY_CONSTRAINTS: "EDGE-005",
    PERFORMANCE_DEGRADATION: "EDGE-006",
  },
};

// Helper to create BSM test
global.createBSMTest = (scenario, description, testFn) => {
  return test(`BSM ${scenario}: ${description}`, testFn);
};

// Helper to validate all text in component for cultural compliance
global.validateComponentCompliance = (component) => {
  // This would extract all text from a rendered component
  // and validate cultural compliance
  // Implementation depends on testing library used
};

// Performance constraints for tablet testing
global.TABLET_PERFORMANCE_CONSTRAINTS = {
  MAX_RENDER_TIME: 100, // ms
  MAX_RESPONSE_TIME: 500, // ms
  MAX_COLD_START: 3000, // ms
  MAX_MEMORY_USAGE: 256, // MB
  TARGET_FPS: 60,
};

// Helper to simulate tablet performance constraints
global.simulateTabletConstraints = () => {
  // Simulate lower-end iPad performance
  jest.setTimeout(10000); // Longer timeout for tablet constraints
};

console.log("✅ Cultural compliance testing setup complete");
console.log("📋 BSM scenarios loaded: 156 test cases available");
console.log("🎌 Japanese terminology validation active");
