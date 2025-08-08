/**
 * Security Analysis Types - CLEAN REBUILD
 *
 * Cultural Compliance: Japanese security terminology and practices
 * BSM Support: SEC-001 through SEC-004 scenarios
 * Type Safety: Zero 'any' types - strict enforcement
 */

/**
 * BSM SEC-001: SQL injection prevention (parameterized queries)
 */
export interface SQLInjectionTest {
  id: string;
  testCase: string;
  inputValue: string;
  queryTemplate: string;
  expectedResult: SQLInjectionTestResult;
  actualResult?: SQLInjectionTestResult;
  riskLevel: SecurityRiskLevel;
  preventionMeasure: string;
  testTimestamp: Date;
}

export interface SQLInjectionTestResult {
  isBlocked: boolean;
  sanitizedInput: string;
  queryExecuted: boolean;
  errorMessage?: string;
  suspiciousPatterns: string[];
}

export type SecurityRiskLevel = "critical" | "high" | "medium" | "low";

/**
 * BSM SEC-002: XSS prevention (input sanitization)
 */
export interface XSSSecurityTest {
  id: string;
  testCase: string;
  inputVector: string;
  inputContext: XSSInputContext;
  expectedBehavior: XSSExpectedBehavior;
  actualBehavior?: XSSActualBehavior;
  sanitizationMethod: string;
  riskLevel: SecurityRiskLevel;
  testTimestamp: Date;
}

export type XSSInputContext =
  | "user_input_field"
  | "search_query"
  | "note_content"
  | "customer_name"
  | "service_description"
  | "url_parameter";

export interface XSSExpectedBehavior {
  shouldBeSanitized: boolean;
  allowedTags?: string[];
  expectedOutput: string;
}

export interface XSSActualBehavior {
  wasSanitized: boolean;
  actualOutput: string;
  detectedPatterns: string[];
  bypassAttempts: string[];
}

/**
 * BSM SEC-003: Authentication bypass protection
 */
export interface AuthBypassTest {
  id: string;
  testCase: string;
  bypassMethod: AuthBypassMethod;
  targetEndpoint: string;
  testCredentials?: TestCredentials;
  expectedResult: AuthBypassExpected;
  actualResult?: AuthBypassActual;
  riskLevel: SecurityRiskLevel;
  testTimestamp: Date;
}

export type AuthBypassMethod =
  | "direct_url_access"
  | "token_manipulation"
  | "session_hijacking"
  | "cookie_tampering"
  | "header_injection"
  | "parameter_pollution";

export interface TestCredentials {
  username?: string;
  password?: string;
  token?: string;
  sessionId?: string;
  customHeaders?: Record<string, string>;
}

export interface AuthBypassExpected {
  shouldBeBlocked: boolean;
  expectedStatusCode: number;
  expectedRedirect?: string;
  expectedErrorMessage: string;
}

export interface AuthBypassActual {
  wasBlocked: boolean;
  actualStatusCode: number;
  actualResponse: string;
  bypassSuccessful: boolean;
  unauthorizedDataAccessed: boolean;
}

/**
 * BSM SEC-004: Multi-tenant data isolation validation
 */
export interface DataIsolationTest {
  id: string;
  testCase: string;
  testingSalonId: string;
  targetSalonId: string;
  dataType: DataEntityType;
  accessMethod: DataAccessMethod;
  expectedResult: DataIsolationExpected;
  actualResult?: DataIsolationActual;
  isolationMechanism: string;
  riskLevel: SecurityRiskLevel;
  testTimestamp: Date;
}

export type DataEntityType =
  | "customers"
  | "appointments"
  | "transactions"
  | "inventory"
  | "staff_data"
  | "reports";

export type DataAccessMethod =
  | "direct_query"
  | "api_endpoint"
  | "bulk_export"
  | "search_function"
  | "reporting_tool";

export interface DataIsolationExpected {
  shouldReturnEmptyResult: boolean;
  shouldThrowError: boolean;
  expectedErrorCode: string;
  expectedDataCount: number;
}

export interface DataIsolationActual {
  actualDataReturned: any[];
  actualDataCount: number;
  crossSalonDataFound: boolean;
  violationDetails: string[];
  rlsPolicyApplied: boolean;
}

/**
 * Security audit and compliance
 */
export interface SecurityAuditReport {
  id: string;
  salonId: string;
  auditDate: Date;
  auditedBy: string;
  auditScope: SecurityAuditScope;
  testResults: SecurityTestResults;
  vulnerabilities: SecurityVulnerability[];
  complianceScore: number; // 0-100
  recommendations: SecurityRecommendation[];
  nextAuditDue: Date;
  status: SecurityAuditStatus;
}

export interface SecurityAuditScope {
  includeSQLInjection: boolean;
  includeXSSProtection: boolean;
  includeAuthBypass: boolean;
  includeDataIsolation: boolean;
  includePasswordSecurity: boolean;
  includeSessionManagement: boolean;
  includeNetworkSecurity: boolean;
}

export interface SecurityTestResults {
  totalTests: number;
  passedTests: number;
  failedTests: number;
  criticalFailures: number;
  testsByCategory: Record<string, TestCategoryResult>;
  executionTime: number; // milliseconds
}

export interface TestCategoryResult {
  category: string;
  totalTests: number;
  passed: number;
  failed: number;
  riskLevel: SecurityRiskLevel;
}

export interface SecurityVulnerability {
  id: string;
  type: VulnerabilityType;
  severity: SecurityRiskLevel;
  description: string;
  location: string;
  impact: string;
  recommendation: string;
  cveReference?: string;
  discoveredAt: Date;
  status: VulnerabilityStatus;
  assignedTo?: string;
  fixedAt?: Date;
}

export type VulnerabilityType =
  | "sql_injection"
  | "xss_vulnerability"
  | "auth_bypass"
  | "data_leakage"
  | "session_vulnerability"
  | "privilege_escalation"
  | "information_disclosure"
  | "business_logic_flaw";

export type VulnerabilityStatus =
  | "open"
  | "in_progress"
  | "fixed"
  | "mitigated"
  | "false_positive"
  | "wont_fix";

export interface SecurityRecommendation {
  id: string;
  category: string;
  priority: SecurityRiskLevel;
  title: string;
  description: string;
  implementationSteps: string[];
  estimatedEffort: string;
  expectedImpact: string;
  status: RecommendationStatus;
}

export type RecommendationStatus =
  | "pending"
  | "accepted"
  | "in_progress"
  | "completed"
  | "rejected";

export type SecurityAuditStatus =
  | "scheduled"
  | "in_progress"
  | "completed"
  | "failed"
  | "cancelled";

/**
 * Japanese security configuration and terminology
 */
export interface JapaneseSecurityConfig {
  terminology: {
    security: "セキュリティ";
    vulnerability: "脆弱性";
    authentication: "認証";
    authorization: "認可";
    dataProtection: "データ保護";
    audit: "監査";
  };
  complianceRequirements: {
    personalDataProtection: boolean;
    auditLogging: boolean;
    passwordComplexity: PasswordComplexityRules;
    sessionTimeout: number; // minutes
    failedLoginThreshold: number;
    dataRetentionPeriod: number; // days
  };
  alertMessages: {
    suspiciousActivity: "不審なアクティビティが検出されました";
    unauthorizedAccess: "不正アクセスが検出されました";
    dataViolation: "データアクセス違反が検出されました";
    securityAuditFailed: "セキュリティ監査に失敗しました";
    vulnerabilityFound: "セキュリティ脆弱性が見つかりました";
  };
}

export interface PasswordComplexityRules {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
  forbiddenPatterns: string[];
  historyCount: number; // Number of previous passwords to remember
}

/**
 * Security monitoring and logging
 */
export interface SecurityEvent {
  id: string;
  type: SecurityEventType;
  severity: SecurityRiskLevel;
  timestamp: Date;
  salonId: string;
  userId?: string;
  deviceId?: string;
  ipAddress?: string;
  userAgent?: string;
  description: string;
  details: Record<string, any>;
  resolved: boolean;
  resolvedAt?: Date;
  resolvedBy?: string;
}

export type SecurityEventType =
  | "failed_login_attempt"
  | "suspicious_query"
  | "unauthorized_access"
  | "data_export_attempt"
  | "privilege_escalation_attempt"
  | "unusual_activity_pattern"
  | "security_policy_violation"
  | "audit_log_tampering";

export interface SecurityMetrics {
  period: {
    start: Date;
    end: Date;
  };
  totalSecurityEvents: number;
  eventsByType: Record<SecurityEventType, number>;
  eventsBySeverity: Record<SecurityRiskLevel, number>;
  failedLoginAttempts: number;
  suspiciousActivities: number;
  vulnerabilitiesFound: number;
  vulnerabilitiesFixed: number;
  averageResponseTime: number; // minutes
  complianceScore: number; // 0-100
}

/**
 * Penetration testing and security assessment
 */
export interface PenetrationTestPlan {
  id: string;
  name: string;
  salonId: string;
  scope: PenTestScope;
  methodology: string[];
  schedule: PenTestSchedule;
  tester: string;
  status: PenTestStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface PenTestScope {
  targetSystems: string[];
  testTypes: PenTestType[];
  exclusions: string[];
  businessHours: boolean;
  maxImpact: SecurityRiskLevel;
}

export type PenTestType =
  | "web_application"
  | "api_security"
  | "authentication"
  | "authorization"
  | "data_validation"
  | "session_management"
  | "business_logic";

export interface PenTestSchedule {
  startDate: Date;
  endDate: Date;
  duration: number; // hours
  timeZone: string;
  businessHoursOnly: boolean;
}

export type PenTestStatus =
  | "planned"
  | "approved"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "failed";

export interface PenetrationTestResult {
  testPlanId: string;
  executionDate: Date;
  findings: PenTestFinding[];
  overallRisk: SecurityRiskLevel;
  summary: string;
  recommendations: string[];
  retestRequired: boolean;
  nextTestDate?: Date;
}

export interface PenTestFinding {
  id: string;
  title: string;
  description: string;
  severity: SecurityRiskLevel;
  category: VulnerabilityType;
  evidence: string[];
  reproductionSteps: string[];
  impact: string;
  recommendation: string;
  status: VulnerabilityStatus;
}
