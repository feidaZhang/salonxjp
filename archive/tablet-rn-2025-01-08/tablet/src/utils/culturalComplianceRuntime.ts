/**
 * SalonX Cultural Compliance Runtime Monitor
 *
 * ZERO TOLERANCE ENFORCEMENT
 * - Actively monitors UI text for cultural violations
 * - Blocks rendering of non-compliant content
 * - Real-time alert system for compliance violations
 * - Production-safe cultural enforcement
 */

import {
  validateJapaneseComplianceDetailed,
  JAPANESE_TERMS,
} from "./culturalCompliance";

// Runtime cultural violation tracking
interface CulturalViolation {
  id: string;
  component: string;
  violation: string;
  context: string;
  timestamp: Date;
  severity: "critical" | "high" | "medium";
  fixed: boolean;
}

class CulturalComplianceMonitor {
  private violations: CulturalViolation[] = [];
  private monitoring = true;
  private alertCallbacks: Array<(violation: CulturalViolation) => void> = [];
  private componentTracker = new Map<string, Set<string>>();

  constructor() {
    if (__DEV__) {
      console.log("🎌 Cultural Compliance Runtime Monitor activated");
      this.startMonitoring();
    }
  }

  /**
   * Start runtime monitoring for cultural compliance
   */
  startMonitoring(): void {
    if (!__DEV__) return;

    // Monitor console logs for cultural violations
    this.interceptConsole();

    // Monitor component rendering for cultural violations
    this.interceptComponentRendering();

    // Setup error boundary for cultural violations
    this.setupErrorBoundary();
  }

  /**
   * Validate component text before rendering
   * CRITICAL: This blocks non-compliant content from reaching users
   */
  validateComponentText(
    componentName: string,
    text: string,
    context = "render",
  ): string {
    if (!this.monitoring) return text;

    const violations = validateJapaneseComplianceDetailed(text);

    if (violations.length > 0) {
      const violation: CulturalViolation = {
        id: `${componentName}-${Date.now()}`,
        component: componentName,
        violation: violations[0],
        context: text.substring(0, 100),
        timestamp: new Date(),
        severity: this.getSeverity(violations[0]),
        fixed: false,
      };

      this.recordViolation(violation);

      if (__DEV__) {
        // In development: throw error to prevent rendering
        throw new Error(
          `🚨 CULTURAL COMPLIANCE VIOLATION: ${componentName}\n` +
            `Violation: ${violations[0]}\n` +
            `Context: ${text}\n` +
            `This component cannot render until cultural compliance is fixed.`,
        );
      } else {
        // In production: log violation and sanitize text
        console.error(
          "Cultural compliance violation in production:",
          violation,
        );
        return this.sanitizeText(text);
      }
    }

    return text;
  }

  /**
   * Validate form input in real-time
   */
  validateInput(
    fieldName: string,
    value: string,
    componentName: string,
  ): { isValid: boolean; error?: string; sanitized: string } {
    const violations = validateJapaneseComplianceDetailed(value);

    if (violations.length === 0) {
      return { isValid: true, sanitized: value };
    }

    const violation: CulturalViolation = {
      id: `input-${fieldName}-${Date.now()}`,
      component: `${componentName}.${fieldName}`,
      violation: violations[0],
      context: value,
      timestamp: new Date(),
      severity: "high",
      fixed: false,
    };

    this.recordViolation(violation);

    return {
      isValid: false,
      error: `文化的コンプライアンス違反: ${this.getJapaneseErrorMessage(violations[0])}`,
      sanitized: this.sanitizeText(value),
    };
  }

  /**
   * Real-time compliance check for dynamic content
   */
  checkDynamicContent(
    content: string,
    source: string,
    callback?: (violations: string[]) => void,
  ): boolean {
    const violations = validateJapaneseComplianceDetailed(content);

    if (violations.length > 0) {
      const violation: CulturalViolation = {
        id: `dynamic-${source}-${Date.now()}`,
        component: source,
        violation: violations.join("; "),
        context: content.substring(0, 100),
        timestamp: new Date(),
        severity: "medium",
        fixed: false,
      };

      this.recordViolation(violation);
      callback?.(violations);
      return false;
    }

    return true;
  }

  /**
   * Monitor API responses for cultural compliance
   */
  validateApiResponse(endpoint: string, response: any, context = "api"): any {
    if (typeof response === "object" && response !== null) {
      return this.deepValidateObject(response, `${endpoint}:${context}`);
    } else if (typeof response === "string") {
      return this.validateComponentText(`api:${endpoint}`, response, context);
    }

    return response;
  }

  /**
   * Deep validation of objects for cultural compliance
   */
  private deepValidateObject(obj: any, source: string): any {
    if (typeof obj !== "object" || obj === null) {
      return obj;
    }

    const validated = Array.isArray(obj) ? [] : {};

    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === "string") {
        (validated as any)[key] = this.validateComponentText(
          `${source}.${key}`,
          value,
          "object_field",
        );
      } else if (typeof value === "object") {
        (validated as any)[key] = this.deepValidateObject(
          value,
          `${source}.${key}`,
        );
      } else {
        (validated as any)[key] = value;
      }
    }

    return validated;
  }

  /**
   * Sanitize text by replacing violations with compliant alternatives
   */
  private sanitizeText(text: string): string {
    let sanitized = text;

    // Replace forbidden customer terms
    JAPANESE_TERMS.forbiddenCustomerTerms.forEach((term) => {
      const regex = new RegExp(`\\b${term}\\b`, "gi");
      sanitized = sanitized.replace(regex, JAPANESE_TERMS.customer);
    });

    // Replace casual language with polite forms
    const casualReplacements = {
      すみません: "申し訳ございません",
      "Loading...": "読み込み中...",
      "Please wait": "お待ちください",
      Error: "申し訳ございません、エラーが発生しました",
      Failed: "申し訳ございません、失敗しました",
    };

    Object.entries(casualReplacements).forEach(([casual, polite]) => {
      const regex = new RegExp(casual, "gi");
      sanitized = sanitized.replace(regex, polite);
    });

    return sanitized;
  }

  /**
   * Get Japanese error message for violation
   */
  private getJapaneseErrorMessage(violation: string): string {
    if (
      violation.includes("customer") ||
      violation.includes("client") ||
      violation.includes("user")
    ) {
      return "お客様という言葉を使用してください";
    }
    if (violation.includes("casual")) {
      return "丁寧語を使用してください（申し訳ございません等）";
    }
    if (violation.includes("Loading")) {
      return "「読み込み中...」を使用してください";
    }
    return "日本の文化的基準に従って修正してください";
  }

  /**
   * Determine violation severity
   */
  private getSeverity(violation: string): "critical" | "high" | "medium" {
    if (
      violation.includes("customer") ||
      violation.includes("client") ||
      violation.includes("user")
    ) {
      return "critical";
    }
    if (violation.includes("keigo") || violation.includes("polite")) {
      return "high";
    }
    return "medium";
  }

  /**
   * Record cultural violation for monitoring
   */
  private recordViolation(violation: CulturalViolation): void {
    this.violations.push(violation);

    // Trigger alert callbacks
    this.alertCallbacks.forEach((callback) => callback(violation));

    // In development, log immediately
    if (__DEV__) {
      console.error(`🚨 Cultural Violation [${violation.severity}]:`, {
        component: violation.component,
        violation: violation.violation,
        context: violation.context,
        timestamp: violation.timestamp,
      });
    }

    // Keep violations list manageable
    if (this.violations.length > 100) {
      this.violations = this.violations.slice(-50);
    }
  }

  /**
   * Intercept console logs for cultural violations
   */
  private interceptConsole(): void {
    const originalLog = console.log;
    const originalWarn = console.warn;
    const originalError = console.error;

    console.log = (...args) => {
      this.validateConsoleOutput("log", args);
      return originalLog.apply(console, args);
    };

    console.warn = (...args) => {
      this.validateConsoleOutput("warn", args);
      return originalWarn.apply(console, args);
    };

    console.error = (...args) => {
      this.validateConsoleOutput("error", args);
      return originalError.apply(console, args);
    };
  }

  /**
   * Validate console output for cultural compliance
   */
  private validateConsoleOutput(level: string, args: any[]): void {
    const text = args.join(" ");
    const violations = validateJapaneseComplianceDetailed(text);

    if (violations.length > 0) {
      const violation: CulturalViolation = {
        id: `console-${level}-${Date.now()}`,
        component: "console",
        violation: violations[0],
        context: text.substring(0, 100),
        timestamp: new Date(),
        severity: "medium",
        fixed: false,
      };

      this.recordViolation(violation);
    }
  }

  /**
   * Intercept React component rendering
   */
  private interceptComponentRendering(): void {
    // This would require React DevTools integration in a real implementation
    if ((window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__) {
      const devtools = (window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__;

      devtools.onCommitFiberRoot = (id: any, root: any) => {
        // Monitor component tree for cultural violations
        this.scanComponentTree(root);
      };
    }
  }

  /**
   * Scan React component tree for cultural violations
   */
  private scanComponentTree(fiber: any): void {
    if (!fiber) return;

    // Check component props and children for text content
    if (fiber.pendingProps) {
      this.validateProps(fiber.type?.name || "Unknown", fiber.pendingProps);
    }

    // Recursively scan children
    let child = fiber.child;
    while (child) {
      this.scanComponentTree(child);
      child = child.sibling;
    }
  }

  /**
   * Validate component props for cultural compliance
   */
  private validateProps(componentName: string, props: any): void {
    Object.entries(props).forEach(([key, value]) => {
      if (typeof value === "string") {
        this.checkDynamicContent(value, `${componentName}.${key}`);
      }
    });
  }

  /**
   * Setup error boundary for cultural violations
   */
  private setupErrorBoundary(): void {
    window.addEventListener("error", (event) => {
      if (event.error?.message?.includes("CULTURAL COMPLIANCE VIOLATION")) {
        // Cultural violation detected - prevent error from reaching users
        event.preventDefault();

        const violation: CulturalViolation = {
          id: `error-boundary-${Date.now()}`,
          component: "error-boundary",
          violation: event.error.message,
          context: event.error.stack || "",
          timestamp: new Date(),
          severity: "critical",
          fixed: false,
        };

        this.recordViolation(violation);
      }
    });
  }

  /**
   * Add alert callback for real-time monitoring
   */
  onViolation(callback: (violation: CulturalViolation) => void): void {
    this.alertCallbacks.push(callback);
  }

  /**
   * Get current violations report
   */
  getViolationsReport(): {
    total: number;
    critical: number;
    high: number;
    medium: number;
    recent: CulturalViolation[];
    byComponent: Record<string, number>;
  } {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

    const recent = this.violations.filter((v) => v.timestamp > oneHourAgo);
    const byComponent: Record<string, number> = {};

    this.violations.forEach((v) => {
      byComponent[v.component] = (byComponent[v.component] || 0) + 1;
    });

    return {
      total: this.violations.length,
      critical: this.violations.filter((v) => v.severity === "critical").length,
      high: this.violations.filter((v) => v.severity === "high").length,
      medium: this.violations.filter((v) => v.severity === "medium").length,
      recent,
      byComponent,
    };
  }

  /**
   * Clear all violations (for testing)
   */
  clearViolations(): void {
    this.violations = [];
  }

  /**
   * Toggle monitoring on/off
   */
  setMonitoring(enabled: boolean): void {
    this.monitoring = enabled;
    console.log(`🎌 Cultural compliance monitoring: ${enabled ? "ON" : "OFF"}`);
  }
}

// Global singleton instance
export const culturalMonitor = new CulturalComplianceMonitor();

/**
 * React Hook for cultural compliance validation
 */
export function useCulturalCompliance() {
  const validateText = (text: string, component = "unknown"): string => {
    return culturalMonitor.validateComponentText(component, text);
  };

  const validateInput = (
    fieldName: string,
    value: string,
    componentName: string,
  ) => {
    return culturalMonitor.validateInput(fieldName, value, componentName);
  };

  const checkContent = (content: string, source: string): boolean => {
    return culturalMonitor.checkDynamicContent(content, source);
  };

  const getReport = () => {
    return culturalMonitor.getViolationsReport();
  };

  return {
    validateText,
    validateInput,
    checkContent,
    getReport,
    monitor: culturalMonitor,
  };
}

/**
 * HOC for automatic cultural compliance validation
 */
export function withCulturalCompliance<T extends Record<string, any>>(
  WrappedComponent: React.ComponentType<T>,
  componentName?: string,
): React.ComponentType<T> {
  const displayName =
    componentName || WrappedComponent.displayName || WrappedComponent.name;

  return function CulturallyCompliantComponent(props: T) {
    // Validate all string props for cultural compliance
    const validatedProps = { ...props };

    Object.entries(props).forEach(([key, value]) => {
      if (typeof value === "string") {
        try {
          validatedProps[key] = culturalMonitor.validateComponentText(
            `${displayName}.${key}`,
            value,
          );
        } catch (error) {
          // Cultural violation detected - component cannot render
          if (__DEV__) {
            throw error;
          } else {
            console.error(
              `Cultural compliance violation in ${displayName}:`,
              error,
            );
          }
        }
      }
    });

    return React.createElement(WrappedComponent, validatedProps);
  };
}

/**
 * Cultural compliance validation decorator for API responses
 */
export function validateApiResponse<T>(endpoint: string, response: T): T {
  return culturalMonitor.validateApiResponse(endpoint, response);
}

/**
 * Runtime cultural compliance error
 */
export class CulturalComplianceError extends Error {
  constructor(component: string, violation: string, context: string) {
    super(
      `🚨 Cultural Compliance Violation in ${component}: ${violation}\nContext: ${context}`,
    );
    this.name = "CulturalComplianceError";
  }
}

export default culturalMonitor;
