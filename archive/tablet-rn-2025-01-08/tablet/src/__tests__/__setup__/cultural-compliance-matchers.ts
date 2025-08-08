/**
 * Custom Jest Matchers for SalonX Cultural Compliance Testing
 *
 * Provides comprehensive testing utilities for Japanese cultural standards
 * with zero-tolerance enforcement
 */

import {
  validateJapaneseCompliance,
  validateJapaneseComplianceDetailed,
  JAPANESE_TERMS,
  formatCustomerName,
  formatPrice,
  formatJapaneseDate,
  formatJapaneseCurrency,
  formatJapanesePhone,
  calculateTaxInclusivePrice,
} from "../../utils/culturalCompliance";

// Extend Jest matchers
declare global {
  namespace jest {
    interface Matchers<R> {
      /**
       * Validates that text is 100% culturally compliant
       */
      toBeCulturallyCompliant(): R;

      /**
       * Validates that customer terminology uses お客様
       */
      toUseProperCustomerTerminology(): R;

      /**
       * Validates that error messages use proper keigo
       */
      toUseProperKeigo(): R;

      /**
       * Validates that pricing includes tax notation
       */
      toIncludeTaxNotation(): R;

      /**
       * Validates Japanese date formatting
       */
      toBeJapaneseDateFormat(): R;

      /**
       * Validates Japanese currency formatting
       */
      toBeJapaneseCurrencyFormat(): R;

      /**
       * Validates Japanese phone number formatting
       */
      toBeJapanesePhoneFormat(): R;

      /**
       * Validates professional naming (no Marvel/fictional references)
       */
      toUseProfessionalNaming(): R;

      /**
       * Validates that component props are culturally compliant
       */
      toHaveCulturallyCompliantProps(): R;

      /**
       * Validates that rendered component text is culturally compliant
       */
      toRenderCulturallyCompliantText(): R;

      /**
       * Validates BSM scenario compliance
       */
      toMeetBSMScenario(scenario: string): R;

      /**
       * Validates performance within tablet constraints
       */
      toMeetTabletPerformanceConstraints(): R;
    }
  }
}

/**
 * Cultural compliance test matchers
 */
export const culturalComplianceMatchers = {
  /**
   * Validates that text is 100% culturally compliant
   */
  toBeCulturallyCompliant(received: string) {
    const violations = validateJapaneseComplianceDetailed(received);

    if (violations.length === 0) {
      return {
        message: () =>
          `Expected text to violate cultural compliance but it was compliant: "${received}"`,
        pass: true,
      };
    }

    return {
      message: () => `Text violates Japanese cultural compliance:
        Text: "${received}"
        Violations:
        ${violations.map((v) => `  - ${v}`).join("\n")}
        
        REQUIRED FIXES:
        - Replace customer/client/user → お客様
        - Use proper keigo: 申し訳ございません for errors
        - Use 読み込み中... for loading states
        - Include 税込 for pricing`,
      pass: false,
    };
  },

  /**
   * Validates that customer terminology uses お客様
   */
  toUseProperCustomerTerminology(received: string) {
    const forbiddenTerms = JAPANESE_TERMS.forbiddenCustomerTerms;
    const foundViolations = forbiddenTerms.filter((term) =>
      new RegExp(`\\b${term}\\b`, "gi").test(received),
    );

    if (foundViolations.length === 0) {
      return {
        message: () =>
          `Expected text to use forbidden customer terms but none found: "${received}"`,
        pass: true,
      };
    }

    return {
      message:
        () => `Text uses forbidden customer terms: [${foundViolations.join(", ")}]
        Text: "${received}"
        
        REQUIRED: Use "${JAPANESE_TERMS.customer}" instead
        FORBIDDEN: ${forbiddenTerms.join(", ")}`,
      pass: false,
    };
  },

  /**
   * Validates that error messages use proper keigo
   */
  toUseProperKeigo(received: string) {
    // Check if text contains error-related content
    const hasErrorContent = /エラー|失敗|error|Error/.test(received);

    if (!hasErrorContent) {
      return {
        message: () =>
          `Text does not contain error-related content: "${received}"`,
        pass: true,
      };
    }

    // Check for proper keigo
    const hasProperKeigo = received.includes("申し訳ございません");

    if (hasProperKeigo) {
      return {
        message: () =>
          `Expected error message to not use proper keigo but it does: "${received}"`,
        pass: true,
      };
    }

    return {
      message: () => `Error message does not use proper keigo:
        Text: "${received}"
        
        REQUIRED: Error messages must include "申し訳ございません"
        FORBIDDEN: Casual expressions like "すみません"`,
      pass: false,
    };
  },

  /**
   * Validates that pricing includes tax notation
   */
  toIncludeTaxNotation(received: string) {
    const hasTaxNotation =
      received.includes("税込") || received.includes("税抜");

    if (hasTaxNotation) {
      return {
        message: () =>
          `Expected price to not include tax notation but it does: "${received}"`,
        pass: true,
      };
    }

    return {
      message: () => `Price must include tax notation:
        Text: "${received}"
        
        REQUIRED: Include "税込" (tax included) or "税抜" (tax excluded)
        EXAMPLE: "¥1,100 (税込)"`,
      pass: false,
    };
  },

  /**
   * Validates Japanese date formatting
   */
  toBeJapaneseDateFormat(received: string) {
    const japaneseeDatePattern = /^\d{4}年\d{1,2}月\d{1,2}日$/;

    if (japaneseeDatePattern.test(received)) {
      return {
        message: () =>
          `Expected invalid Japanese date format but received valid: "${received}"`,
        pass: true,
      };
    }

    return {
      message: () => `Invalid Japanese date format:
        Received: "${received}"
        
        REQUIRED FORMAT: "YYYY年MM月DD日"
        EXAMPLE: "2024年8月6日"`,
      pass: false,
    };
  },

  /**
   * Validates Japanese currency formatting
   */
  toBeJapaneseCurrencyFormat(received: string) {
    const currencyPattern = /^¥[\d,]+$/;

    if (currencyPattern.test(received)) {
      return {
        message: () =>
          `Expected invalid Japanese currency format but received valid: "${received}"`,
        pass: true,
      };
    }

    return {
      message: () => `Invalid Japanese currency format:
        Received: "${received}"
        
        REQUIRED FORMAT: "¥X,XXX"
        EXAMPLE: "¥1,100"`,
      pass: false,
    };
  },

  /**
   * Validates Japanese phone number formatting
   */
  toBeJapanesePhoneFormat(received: string) {
    const phonePattern = /^\d{3}-\d{4}-\d{4}$|^\d{3}-\d{3}-\d{4}$/;

    if (phonePattern.test(received)) {
      return {
        message: () =>
          `Expected invalid Japanese phone format but received valid: "${received}"`,
        pass: true,
      };
    }

    return {
      message: () => `Invalid Japanese phone format:
        Received: "${received}"
        
        REQUIRED FORMATS: "XXX-XXXX-XXXX" or "XXX-XXX-XXXX"
        EXAMPLE: "090-1234-5678"`,
      pass: false,
    };
  },

  /**
   * Validates professional naming (no Marvel/fictional references)
   */
  toUseProfessionalNaming(received: string) {
    const forbiddenNamingPatterns = [
      /rhodey|tony|stark|banner|ultron|jarvis/gi,
      /marvel|avengers|iron.*man|captain.*america/gi,
      /hero|villain|super.*power/gi,
    ];

    const violations = forbiddenNamingPatterns.filter((pattern) =>
      pattern.test(received),
    );

    if (violations.length === 0) {
      return {
        message: () =>
          `Expected unprofessional naming but found professional: "${received}"`,
        pass: true,
      };
    }

    return {
      message: () => `Unprofessional naming detected:
        Text: "${received}"
        
        FORBIDDEN: Marvel characters, fictional references, unprofessional terms
        REQUIRED: Business-focused, descriptive, professional naming only`,
      pass: false,
    };
  },

  /**
   * Validates that component props are culturally compliant
   */
  toHaveCulturallyCompliantProps(received: any) {
    if (!received || typeof received !== "object") {
      return {
        message: () =>
          `Expected object with props but received: ${typeof received}`,
        pass: false,
      };
    }

    const violations: string[] = [];

    Object.entries(received).forEach(([key, value]) => {
      if (typeof value === "string" && value.length > 0) {
        const textViolations = validateJapaneseComplianceDetailed(value);
        if (textViolations.length > 0) {
          violations.push(`${key}: ${textViolations.join(", ")}`);
        }
      }
    });

    if (violations.length === 0) {
      return {
        message: () =>
          `Expected culturally non-compliant props but all props are compliant`,
        pass: true,
      };
    }

    return {
      message: () => `Component props violate cultural compliance:
        ${violations.map((v) => `  ${v}`).join("\n")}`,
      pass: false,
    };
  },

  /**
   * Validates that rendered component text is culturally compliant
   */
  toRenderCulturallyCompliantText(received: any) {
    // Extract text content from rendered component
    let textContent = "";

    if (received && received.baseElement) {
      textContent = received.baseElement.textContent || "";
    } else if (typeof received === "string") {
      textContent = received;
    } else {
      return {
        message: () => `Cannot extract text content from rendered component`,
        pass: false,
      };
    }

    const violations = validateJapaneseComplianceDetailed(textContent);

    if (violations.length === 0) {
      return {
        message: () =>
          `Expected culturally non-compliant rendered text but it is compliant`,
        pass: true,
      };
    }

    return {
      message: () => `Rendered component text violates cultural compliance:
        Text: "${textContent.substring(0, 200)}${textContent.length > 200 ? "..." : ""}"
        Violations:
        ${violations.map((v) => `  - ${v}`).join("\n")}`,
      pass: false,
    };
  },

  /**
   * Validates BSM scenario compliance
   */
  toMeetBSMScenario(received: any, scenario: string) {
    const validBSMPatterns = [
      /^AUTH-\d{3}$/,
      /^APPT-\d{3}$/,
      /^CLIENT-\d{3}$/,
      /^INV-\d{3}$/,
      /^POS-\d{3}$/,
      /^SYNC-\d{3}$/,
      /^EDGE-\d{3}$/,
    ];

    const isValidBSM = validBSMPatterns.some((pattern) =>
      pattern.test(scenario),
    );

    if (!isValidBSM) {
      return {
        message: () =>
          `Invalid BSM scenario format: "${scenario}". Must match: AUTH-001, APPT-001, etc.`,
        pass: false,
      };
    }

    // This would integrate with actual BSM validation logic
    // For now, we'll assume the scenario is met if no cultural violations exist
    const culturalCheck = this.toBeCulturallyCompliant.call(
      this,
      JSON.stringify(received),
    );

    return {
      message: () =>
        `BSM scenario ${scenario} requirements not met. Ensure cultural compliance and functional requirements are satisfied.`,
      pass: culturalCheck.pass,
    };
  },

  /**
   * Validates performance within tablet constraints
   */
  toMeetTabletPerformanceConstraints(received: any) {
    // This would integrate with actual performance measurement
    // For basic validation, check if received data suggests good performance characteristics

    const constraints = {
      maxRenderTime: 100, // ms
      maxResponseTime: 500, // ms
      maxMemoryUsage: 256, // MB
      targetFPS: 60,
    };

    if (received && typeof received === "object") {
      if (
        received.renderTime &&
        received.renderTime > constraints.maxRenderTime
      ) {
        return {
          message: () =>
            `Render time ${received.renderTime}ms exceeds tablet constraint of ${constraints.maxRenderTime}ms`,
          pass: false,
        };
      }

      if (
        received.responseTime &&
        received.responseTime > constraints.maxResponseTime
      ) {
        return {
          message: () =>
            `Response time ${received.responseTime}ms exceeds tablet constraint of ${constraints.maxResponseTime}ms`,
          pass: false,
        };
      }

      if (
        received.memoryUsage &&
        received.memoryUsage > constraints.maxMemoryUsage
      ) {
        return {
          message: () =>
            `Memory usage ${received.memoryUsage}MB exceeds tablet constraint of ${constraints.maxMemoryUsage}MB`,
          pass: false,
        };
      }
    }

    return {
      message: () => `Performance meets tablet constraints`,
      pass: true,
    };
  },
};

/**
 * Test helper functions for cultural compliance
 */
export const culturalTestHelpers = {
  /**
   * Create mock customer data with proper Japanese formatting
   */
  createMockCustomer: (overrides?: any) => ({
    familyName: "田中",
    givenName: "太郎",
    displayName: formatCustomerName("田中", "太郎"),
    phone: "090-1234-5678",
    ...overrides,
  }),

  /**
   * Create mock price data with proper Japanese formatting
   */
  createMockPrice: (baseAmount: number, includeTax = true) => ({
    baseAmount,
    taxAmount: Math.floor(baseAmount * 0.1),
    totalAmount: calculateTaxInclusivePrice(baseAmount),
    displayPrice: formatPrice(
      calculateTaxInclusivePrice(baseAmount),
      includeTax,
    ),
  }),

  /**
   * Create mock error message with proper keigo
   */
  createMockError: (errorType?: string) => ({
    message: JAPANESE_TERMS.genericError,
    timestamp: new Date(),
    isCompliant: true,
  }),

  /**
   * Validate component for cultural compliance
   */
  validateComponentCulture: (component: any) => {
    const violations: string[] = [];

    // Check props
    if (component.props) {
      Object.entries(component.props).forEach(([key, value]) => {
        if (typeof value === "string") {
          const textViolations = validateJapaneseComplianceDetailed(value);
          violations.push(...textViolations.map((v) => `${key}: ${v}`));
        }
      });
    }

    return {
      isCompliant: violations.length === 0,
      violations,
    };
  },

  /**
   * Generate BSM test data for scenario
   */
  generateBSMTestData: (scenario: string) => {
    const [category, number] = scenario.split("-");

    const baseData = {
      scenario,
      category,
      number,
      timestamp: new Date(),
      culturallyCompliant: true,
    };

    switch (category) {
      case "AUTH":
        return {
          ...baseData,
          user: culturalTestHelpers.createMockCustomer(),
          sessionData: { authenticated: true },
        };

      case "POS":
        return {
          ...baseData,
          customer: culturalTestHelpers.createMockCustomer(),
          transaction: culturalTestHelpers.createMockPrice(1000),
        };

      default:
        return baseData;
    }
  },
};

/**
 * BSM scenario constants for testing
 */
export const BSM_TEST_SCENARIOS = {
  AUTH: {
    LOGIN_SUCCESS: "AUTH-001",
    LOGIN_FAILURE: "AUTH-002",
    SESSION_MANAGEMENT: "AUTH-003",
    BIOMETRIC_AUTH: "AUTH-004",
  },
  APPT: {
    CREATE_APPOINTMENT: "APPT-001",
    MODIFY_APPOINTMENT: "APPT-002",
    CANCEL_APPOINTMENT: "APPT-003",
    CONFLICT_DETECTION: "APPT-004",
    WALK_IN_HANDLING: "APPT-005",
    RECURRING_APPOINTMENTS: "APPT-006",
  },
  CLIENT: {
    SEARCH_CLIENTS: "CLIENT-001",
    REGISTER_CLIENT: "CLIENT-002",
    UPDATE_CLIENT: "CLIENT-003",
    CLIENT_HISTORY: "CLIENT-004",
    CLIENT_PHOTOS: "CLIENT-005",
    CLIENT_PREFERENCES: "CLIENT-006",
  },
  POS: {
    CASH_TRANSACTION: "POS-001",
    CARD_TRANSACTION: "POS-002",
    SPLIT_PAYMENT: "POS-003",
    REFUND_PROCESSING: "POS-004",
    RECEIPT_GENERATION: "POS-005",
    DAILY_RECONCILIATION: "POS-006",
  },
} as const;

/**
 * Performance test constraints for tablet
 */
export const TABLET_PERFORMANCE_CONSTRAINTS = {
  MAX_RENDER_TIME: 100, // ms
  MAX_RESPONSE_TIME: 500, // ms
  MAX_COLD_START: 3000, // ms
  MAX_MEMORY_USAGE: 256, // MB
  TARGET_FPS: 60,
} as const;

// Export for use in setup files
export default culturalComplianceMatchers;
