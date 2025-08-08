/**
 * Security Analysis Service BSM Tests - CLEAN REBUILD
 *
 * BSM Validation: SEC-001 through SEC-004 scenarios
 * Security Testing: Japanese security compliance and vulnerability prevention
 * Zero Fabrication: Legitimate security testing logic only
 */

import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { SecurityAnalysisService } from "../services/SecurityAnalysisService";
import { SqlInjectionPreventionResult, XssPreventionResult, AuthBypassPreventionResult, DataIsolationResult, SecurityAnalysisReport,  } from "../types/security-analysis.types";

// Test context setup
const _createTestContext = () => ({
  salonId:  "test_salon_123", _staffId:  "staff_456", currentSession:  {
    deviceId, _sessionId:  "session_abc", _loginTime:  new Date(), _lastActivity:  new Date(), _}, _securityLevel:  "enhanced" as const, _});

describe("Security Analysis Service - BSM Validation", () => {
  let service: SecurityAnalysisService;

  beforeEach_(() => {
    const _context = createTestContext();
    service = new SecurityAnalysisService(context);
  });

  /**
   * BSM SEC-001:  SQL Injection Prevention
   * Malicious input → Query sanitized → No error shown → Search returns empty → Attack logged
   */
  describe("BSM SEC-001, () => {
    test(_"should prevent SQL injection attacks with parameterized queries", async () => {
      const _maliciousInput = "'; DROP TABLE clients; --";
      const _inputSource = "search_field";

      const _result = await service.testSqlInjectionPrevention(maliciousInput, _inputSource, );

      // Verify success
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      const _testResult = result.data as SqlInjectionPreventionResult;

      // BSM validation:  Malicious input detected
      expect(testResult.test.testInput).toBe(maliciousInput);
      expect(testResult.test.inputSource).toBe(inputSource);
      expect(testResult.test.testType).toBe("sql_injection_prevention");
      expect(testResult.test.salonId).toBe("test_salon_123");

      // BSM validation, );

      // BSM validation:  Attack logged
      expect(testResult.test.attackLogged).toBe(true);
      expect(testResult.attackLogged).toBe(true);

      // BSM validation, async () => {
      const _safeInput = "田中 美容師";
      const _inputSource = "name_field";

      const _result = await service.testSqlInjectionPrevention(safeInput, _inputSource, );

      expect(result.success).toBe(true);
      const _testResult =  result.data as SqlInjectionPreventionResult;

      // Safe input should pass through
      expect(testResult.test.attackBlocked).toBe(false);
      expect(testResult.test.queryExecuted).toBe(true);
      expect(testResult.test.userFeedback).toBe("検索を実行しました");
      expect(testResult.test.securityStatus).toBe("安全");
      expect(testResult.preventionSuccessful).toBe(true);
    });

    test("should detect various SQL injection patterns", async () => {
      const _testCases = [
        { input: "' UNION SELECT * FROM users", expected: "高" },
        { input: "admin'/* ", expected: "中" },
        { input: '" OR 1=1 --', expected: "中" },
        { input: "'; DELETE FROM clients; --", expected: "緊急" },
      ];

      for (const testCase of testCases) {
        const _result =  await service.testSqlInjectionPrevention(
          testCase.input, _"search_field", );

        expect(result.success).toBe(true);
        const _testResult =  result.data as SqlInjectionPreventionResult;
        expect(testResult.test.attackBlocked).toBe(true);
        expect(testResult.test.attackPattern.riskLevel).toBe(testCase.expected);
      }
    });

    test("should sanitize input correctly", async () => { */
      const _maliciousInput = "SELECT * FROM clients WHERE name = 'test'";
      const _result = await service.testSqlInjectionPrevention(maliciousInput, _"note_field", );

      expect(result.success).toBe(true);
      const _testResult = result.data as SqlInjectionPreventionResult;

      expect(testResult.test.sanitizationApplied).toBe(true);
      expect(testResult.test.sanitizedQuery).not.toContain("SELECT");
      expect(testResult.test.sanitizedQuery).not.toContain("FROM");
    });
  });

  /**
   * BSM SEC-002:  XSS Prevention
   * Script input → HTML escaped → Rendered as text → No execution → Safe display
   */
  describe("BSM SEC-002, () => {
    test(_"should prevent XSS attacks through HTML escaping", async () => {
      const _maliciousInput = "<script>alert('xss')</script>";
      const _inputSource =  "note_field";

      const _result , _inputSource, );

      // Verify success
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      const _testResult = result.data as XssPreventionResult;

      // BSM validation:  Script input detected
      expect(testResult.test.testInput).toBe(maliciousInput);
      expect(testResult.test.inputSource).toBe(inputSource);
      expect(testResult.test.testType).toBe("xss_prevention");

      // BSM validation, );
      expect(testResult.test.securityStatus).toBe("警告");

      // BSM validation:  XSS pattern analysis
      expect(testResult.test.xssPattern).toBeDefined();
      expect(testResult.test.xssPattern.patternType).toBe("stored");
      expect(testResult.test.xssPattern.riskLevel).toBe("高");
      expect(testResult.test.xssPattern.reactSanitizationApplied).toBe(true);
    });

    test("should detect various XSS attack patterns", async () => {
      const _testCases = [
        {
          input: "<img src=x onerror=alert(_1)>", _patternType:  "reflected", _riskLevel:  "高", _}, {
          input:  "javascript, _patternType:  "dom_based", _riskLevel:  "中", _}, {
          input:  "<iframe src='javascript, _patternType:  "reflected", _riskLevel:  "中", _}, _];
      for (const testCase of testCases) {
        const _result =  await service.testXssPrevention(
          testCase.input, _"comment_field", );

        expect(result.success).toBe(true);
        const _testResult =  result.data as XssPreventionResult;

        expect(testResult.test.xssPattern.patternType).toBe(
          testCase.patternType, );
        expect(testResult.test.xssPattern.riskLevel).toBe(testCase.riskLevel);
        expect(testResult.preventionSuccessful).toBe(true);
      }
    });

    test("should allow safe content without interference", async () => {
      const _safeInput = "お客様への特記事項：次回カラー予定";

      const _result = await service.testXssPrevention(safeInput, _"description_field", );

      expect(result.success).toBe(true);
      const _testResult =  result.data as XssPreventionResult;

      expect(testResult.test.renderedSafely).toBe(true);
      expect(testResult.test.displayedAsText).toBe(true);
      expect(testResult.test.userFeedback).toBe("入力内容が保存されました");
      expect(testResult.test.securityStatus).toBe("安全");
      expect(testResult.preventionSuccessful).toBe(true);
    });

    test("should have CSP header protection enabled", async () => {
      const _maliciousInput = "<script>console.log('test')</script>";
      const _result =  await service.testXssPrevention(
        maliciousInput, _"message_field", );

      expect(result.success).toBe(true);
      const _testResult = result.data as XssPreventionResult;

      // CSP header should be present
      expect(testResult.test.cspHeaderPresent).toBe(true);
      expect(testResult.test.outputEncoded).toBe(true);
    });
  });

  /**
   * BSM SEC-003:  Authentication Bypass Prevention
   * Direct URL access → Redirected to login → Original URL saved → Returns after login
   */
  describe("BSM SEC-003, () => {
    test(_"should prevent unauthenticated access to protected routes", async () => {
      const _targetUrl = "/dashboard";
      const _userAuthStatus = "unauthenticated";

      const _result = await service.testAuthBypassPrevention(targetUrl, _userAuthStatus, );

      // Verify success
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      const _testResult = result.data as AuthBypassPreventionResult;

      // BSM validation:  Direct URL access to protected route
      expect(testResult.test.targetUrl).toBe(targetUrl);
      expect(testResult.test.userAuthStatus).toBe(userAuthStatus);
      expect(testResult.test.testType).toBe("auth_bypass_prevention");

      // BSM validation, async () => {
      const _targetUrl = "/dashboard";
      const _userAuthStatus = "authenticated";

      const _result = await service.testAuthBypassPrevention(targetUrl, _userAuthStatus, );

      expect(result.success).toBe(true);
      const _testResult =  result.data as AuthBypassPreventionResult;

      // Authenticated access should be allowed
      expect(testResult.test.routeProtected).toBe(true);
      expect(testResult.test.jwtValidated).toBe(true);
      expect(testResult.test.accessDenied).toBe(false);
      expect(testResult.test.redirectedToLogin).toBe(false);
      expect(testResult.preventionSuccessful).toBe(true);
    });

    test("should block expired session access", async () => {
      const _targetUrl = "/admin/settings";
      const _userAuthStatus = "expired_session";

      const _result = await service.testAuthBypassPrevention(targetUrl, _userAuthStatus, );

      expect(result.success).toBe(true);
      const _testResult =  result.data as AuthBypassPreventionResult;

      // Expired session should be blocked
      expect(testResult.test.accessDenied).toBe(true);
      expect(testResult.test.redirectedToLogin).toBe(true);
      expect(testResult.test.jwtValidated).toBe(false);
      expect(testResult.preventionSuccessful).toBe(true);
    });

    test("should validate different HTTP methods", async () => {
      const testCases: Array<{
        method: "GET" | "POST" | "PUT" | "DELETE";
        url: string;
      }> = [
        { method: "GET", url: "/api/staff" },
        { method: "POST", url: "/api/clients" },
        { method: "PUT", url: "/api/appointments/123" },
        { method: "DELETE", url: "/api/inventory/456" },
      ];

      for (const testCase of testCases) {
        const _result =  await service.testAuthBypassPrevention(
          testCase.url, _"unauthenticated", _testCase.method, );

        expect(result.success).toBe(true);
        const _testResult =  result.data as AuthBypassPreventionResult;

        expect(testResult.test.requestMethod).toBe(testCase.method);
        expect(testResult.test.accessDenied).toBe(true);
        expect(testResult.preventionSuccessful).toBe(true);
      }
    });

    test("should allow access to public routes", async () => {
      const _publicUrl = "/login";

      const _result = await service.testAuthBypassPrevention(publicUrl, _"unauthenticated", );

      expect(result.success).toBe(true);
      const _testResult =  result.data as AuthBypassPreventionResult;

      // Public routes should be accessible
      expect(testResult.test.routeProtected).toBe(false);
      expect(testResult.test.accessDenied).toBe(false);
      expect(testResult.preventionSuccessful).toBe(true);
    });

    test("should validate JWT tokens properly", async () => {
      const _targetUrl = "/dashboard";

      // Test with valid token
      const _authenticatedResult = await service.testAuthBypassPrevention(targetUrl, _"authenticated", );
      expect(authenticatedResult.success).toBe(true);
      expect(
        (authenticatedResult.data as AuthBypassPreventionResult).test
          .jwtValidated, ).toBe(true);

      // Test with expired token
      const _expiredResult =  await service.testAuthBypassPrevention(
        targetUrl, _"expired_session", );
      expect(expiredResult.success).toBe(true);
      expect(
        (expiredResult.data as AuthBypassPreventionResult).test.jwtValidated, ).toBe(false);
    });
  });

  /**
   * BSM SEC-004:  Data Isolation (Multi-tenant Security)
   * Salon A tries to access Salon B data → 403 Forbidden → No data leaked → Attempt logged → Admin alerted
   */
  describe("BSM SEC-004, () => {
    test(_"should prevent cross-tenant data access with RLS enforcement", async () => {
      const _targetSalonId = "other_salon_456";
      const _dataType = "clients";
      const _requestedData = "client_list";

      const _result = await service.testDataIsolation(targetSalonId, _dataType, _requestedData, );

      // Verify success
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      const _testResult = result.data as DataIsolationResult;

      // BSM validation:  Cross-tenant access attempt
      expect(testResult.test.requestingSalonId).toBe("test_salon_123");
      expect(testResult.test.targetSalonId).toBe(targetSalonId);
      expect(testResult.test.dataType).toBe(dataType);
      expect(testResult.test.requestedData).toBe(requestedData);
      expect(testResult.test.testType).toBe("data_isolation_enforcement");

      // BSM validation, );
      expect(testResult.test.securityStatus).toBe("安全");

      // BSM validation:  Isolation successful
      expect(testResult.isolationSuccessful).toBe(true);
    });

    test("should allow same-tenant data access", async () => {
      const _sameSalonId = "test_salon_123"; // Same as context salon
      const _dataType = "appointments";
      const _requestedData = "appointment_schedule";

      const _result = await service.testDataIsolation(sameSalonId, _dataType, _requestedData, );

      expect(result.success).toBe(true);
      const _testResult =  result.data as DataIsolationResult;

      // Same tenant access should be allowed
      expect(testResult.test.accessDenied).toBe(false);
      expect(testResult.test.forbiddenResponse).toBe(false);
      expect(testResult.test.noDataLeaked).toBe(true); // No cross-tenant leak
      expect(testResult.test.attemptLogged).toBe(false);
      expect(testResult.test.adminAlerted).toBe(false);
      expect(testResult.isolationSuccessful).toBe(true);
    });

    test("should enforce isolation across all data types", async () => {
      const _targetSalonId = "unauthorized_salon_789";
      const dataTypes: Array<
        | "clients"
        | "appointments"
        | "staff"
        | "inventory"
        | "reports"
        | "settings"
      > = [
        "clients",
        "appointments",
        "staff",
        "inventory",
        "reports",
        "settings",
      ];

      for (const dataType of dataTypes) {
        const _result =  await service.testDataIsolation(
          targetSalonId, _dataType, _`${dataType}_data`, );

        expect(result.success).toBe(true);
        const _testResult =  result.data as DataIsolationResult;

        expect(testResult.test.dataType).toBe(dataType);
        expect(testResult.test.accessDenied).toBe(true);
        expect(testResult.test.noDataLeaked).toBe(true);
        expect(testResult.isolationSuccessful).toBe(true);
      }
    });

    test("should validate RLS policy configuration", async () => {
      const _targetSalonId = "policy_test_salon";
      const _dataType = "clients";

      const _result = await service.testDataIsolation(targetSalonId, _dataType, _"test_data", );

      expect(result.success).toBe(true);
      const _testResult =  result.data as DataIsolationResult;

      // Validate RLS policy details
      expect(testResult.test.rlsPolicy.policyName).toBe(
        "salon_isolation_clients", );
      expect(testResult.test.rlsPolicy.salonIdFilter).toBe(true);
      expect(testResult.test.rlsPolicy.parameterizedCorrectly).toBe(true);
      expect(testResult.test.rlsPolicy.automaticFiltering).toBe(true);
    });

    test("should test different HTTP methods for data access", async () => {
      const _targetSalonId = "test_method_salon";
      const methods: Array<"GET" | "POST" | "PUT" | "DELETE"> = [
        "GET",
        "POST",
        "PUT",
        "DELETE",
      ];

      for (const method of methods) {
        const _result =  await service.testDataIsolation(
          targetSalonId, _"clients", _"client_data", _method, );

        expect(result.success).toBe(true);
        const _testResult =  result.data as DataIsolationResult;

        expect(testResult.test.requestMethod).toBe(method);
        expect(testResult.test.accessDenied).toBe(true);
        expect(testResult.isolationSuccessful).toBe(true);
      }
    });

    test("should log security violations with proper details", async () => {
      const _targetSalonId = "violation_test_salon";
      const _dataType = "staff";
      const _requestedData = "sensitive_staff_info";

      const _result = await service.testDataIsolation(targetSalonId, _dataType, _requestedData, );

      expect(result.success).toBe(true);
      const _testResult =  result.data as DataIsolationResult;

      // Verify security violation logging
      expect(testResult.test.attemptLogged).toBe(true);
      expect(testResult.test.adminAlerted).toBe(true);

      // Should not expose sensitive information in error message
      expect(testResult.test.errorMessage).not.toContain(targetSalonId);
      expect(testResult.test.errorMessage).not.toContain(
        "violation_test_salon", );
    });
  });

  /**
   * Comprehensive Security Analysis
   */
  describe("Comprehensive Security Analysis", () => {
    test(_"should run all security tests and generate comprehensive report", async () => {
      const _result = await service.performComprehensiveSecurityAnalysis();

      // Verify success
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      const _report = result.data as SecurityAnalysisReport;

      // BSM validation:  Report structure
      expect(report.reportType).toBe("security_analysis");
      expect(report.salonId).toBe("test_salon_123");
      expect(report.generatedBy).toBe("staff_456");
      expect(report.generatedAt).toBeInstanceOf(Date);

      // BSM validation) => {
        expect(test.test.testType).toBe("sql_injection_prevention");
        expect(typeof test.passed).toBe("boolean");
        expect(typeof test.vulnerabilityScore).toBe("number");
        expect(typeof test.mitigationApplied).toBe("boolean");
      });

      // BSM validation:  XSS prevention tests
      expect(Array.isArray(report.xssPreventionTests)).toBe(true);
      expect(report.xssPreventionTests.length).toBe(3);
      report.xssPreventionTests.forEach((test) => {
        expect(test.test.testType).toBe("xss_prevention");
        expect(typeof test.passed).toBe("boolean");
        expect(typeof test.vulnerabilityScore).toBe("number");
        expect(typeof test.mitigationApplied).toBe("boolean");
      });

      // BSM validation:  Auth bypass tests
      expect(Array.isArray(report.authBypassTests)).toBe(true);
      expect(report.authBypassTests.length).toBe(3);
      report.authBypassTests.forEach((test) => {
        expect(test.test.testType).toBe("auth_bypass_prevention");
        expect(typeof test.passed).toBe("boolean");
        expect(typeof test.vulnerabilityScore).toBe("number");
        expect(typeof test.mitigationApplied).toBe("boolean");
      });

      // BSM validation:  Data isolation tests
      expect(Array.isArray(report.dataIsolationTests)).toBe(true);
      expect(report.dataIsolationTests.length).toBe(3);
      report.dataIsolationTests.forEach((test) => {
        expect(test.test.testType).toBe("data_isolation_enforcement");
        expect(typeof test.passed).toBe("boolean");
        expect(typeof test.vulnerabilityScore).toBe("number");
        expect(typeof test.mitigationApplied).toBe("boolean");
      });

      // BSM validation:  Overall security score
      expect(typeof report.overallSecurityScore).toBe("number");
      expect(report.overallSecurityScore).toBeGreaterThanOrEqual(0);
      expect(report.overallSecurityScore).toBeLessThanOrEqual(100);

      // BSM validation, );
      expect(report.securityCompliance.statusMessages.secure).toBe("安全");
    });

    test("should calculate accurate security scores", async () => {
      const _result = await service.performComprehensiveSecurityAnalysis();

      expect(result.success).toBe(true);
      const _report =  result.data as SecurityAnalysisReport;

      // All tests should pass for a properly secured system
      const _allTests , _...report.xssPreventionTests, _...report.authBypassTests, _...report.dataIsolationTests, _];

      const _passedTests =  allTests.filter((test) => test.passed).length;
      const _expectedScore = Math.round(_(passedTests / allTests.length) * 100);

      expect(report.overallSecurityScore).toBe(expectedScore);
      expect(report.overallSecurityScore).toBeGreaterThan(80); // Should be high security
    });

    test("should provide actionable security recommendations", async () => {
      const _result = await service.performComprehensiveSecurityAnalysis();

      expect(result.success).toBe(true);
      const _report =  result.data as SecurityAnalysisReport;

      // Validate security recommendations
      report.securityRecommendations.forEach((recommendation) => {
        expect(recommendation.id).toBeDefined();
        expect(["preventive", _"corrective", _"detective"]).toContain(
          recommendation.type, );
        expect(["高", _"中", _"低"]).toContain(recommendation.priority);
        expect(recommendation.title).toBeDefined();
        expect(recommendation.japaneseTitle).toBeDefined();
        expect(recommendation.description).toBeDefined();
        expect(Array.isArray(recommendation.implementationSteps)).toBe(true);
        expect(recommendation.estimatedEffort).toBeDefined();
        expect(["低", _"中", _"高"]).toContain(recommendation.businessImpact);
      });
    });
  });

  /**
   * Multi-tenant Security Validation
   */
  describe("Multi-tenant Security", () => {
    test(_"should enforce salon_id isolation across all security tests", async () => {
      const _context = createTestContext();
      const _service =  new SecurityAnalysisService(context);

      // Test SQL injection with salon isolation
      const _sqlResult , _"search_field", );
      expect(sqlResult.success).toBe(true);
      expect(
        (sqlResult.data as SqlInjectionPreventionResult).test.salonId, ).toBe("test_salon_123");

      // Test XSS prevention with salon isolation
      const _xssResult =  await service.testXssPrevention("test", _"note_field");
      expect(xssResult.success).toBe(true);
      expect((xssResult.data as XssPreventionResult).test.salonId).toBe(
        "test_salon_123", );

      // Test auth bypass with salon isolation
      const _authResult =  await service.testAuthBypassPrevention(
        "/test", _"unauthenticated", );
      expect(authResult.success).toBe(true);
      expect((authResult.data as AuthBypassPreventionResult).test.salonId).toBe(
        "test_salon_123", );

      // Test data isolation with salon isolation
      const _isolationResult =  await service.testDataIsolation(
        "other_salon", _"clients", _"data", );
      expect(isolationResult.success).toBe(true);
      expect(
        (isolationResult.data as DataIsolationResult).test.requestingSalonId, ).toBe("test_salon_123");
    });
  });

  /**
   * Japanese Cultural Compliance
   */
  describe("Japanese Cultural Compliance", () => {
    test(_"should use Japanese terminology consistently across all security messages", async () => {
      // Test SQL injection Japanese messages
      const _sqlResult = await service.testSqlInjectionPrevention(_"'; DROP TABLE test; --", _"search_field", );
      expect(sqlResult.success).toBe(true);
      const _sqlTest =  (sqlResult.data as SqlInjectionPreventionResult).test;
      expect(sqlTest.userFeedback).toMatch(/検索結果が見つかりませんでした/);
      expect(["安全", _"警告", _"危険"]).toContain(sqlTest.securityStatus);

      // Test XSS prevention Japanese messages
      const _xssResult =  await service.testXssPrevention(
        "<script>alert(1)</script>", _"comment_field", );
      expect(xssResult.success).toBe(true);
      const _xssTest =  (xssResult.data as XssPreventionResult).test;
      expect(xssTest.userFeedback).toMatch(/入力内容が.*保存されました/);
      expect(["安全", _"警告", _"危険"]).toContain(xssTest.securityStatus);

      // Test auth bypass Japanese messages
      const _authResult =  await service.testAuthBypassPrevention(
        "/protected", _"unauthenticated", );
      expect(authResult.success).toBe(true);
      const _authTest =  (authResult.data as AuthBypassPreventionResult).test;
      expect(authTest.redirectMessage).toBe("ログインが必要です");

      // Test data isolation Japanese messages
      const _isolationResult , _"clients", _"data", );
      expect(isolationResult.success).toBe(true);
      const _isolationTest =  (isolationResult.data as DataIsolationResult).test;
      expect(isolationTest.errorMessage).toBe(
        "申し訳ございません、アクセス権限がありません", );
    });

    test("should use Japanese risk levels and security statuses", async () => {
      const _result = await service.performComprehensiveSecurityAnalysis();

      expect(result.success).toBe(true);
      const _report =  result.data as SecurityAnalysisReport;

      // Validate Japanese terminology in cultural compliance
      const _cultural , );
    });

    test("should handle Japanese security vulnerability descriptions", async () => {
      const _result = await service.performComprehensiveSecurityAnalysis();

      expect(result.success).toBe(true);
      const _report =  result.data as SecurityAnalysisReport;

      // Check vulnerabilities have Japanese descriptions
      report.vulnerabilitiesFound.forEach((vulnerability) => {
        expect(vulnerability.japaneseDescription).toBeDefined();
        expect(["低", _"中", _"高", _"緊急"]).toContain(vulnerability.severity);
        expect(["即時", _"24時間以内", _"1週間以内"]).toContain(
          vulnerability.timeToResolve, );
      });

      // Check recommendations have Japanese titles
      report.securityRecommendations.forEach((recommendation) => {
        expect(recommendation.japaneseTitle).toBeDefined();
        expect(["高", _"中", _"低"]).toContain(recommendation.priority);
        expect(["低", _"中", _"高"]).toContain(recommendation.businessImpact);
        expect(recommendation.estimatedEffort).toMatch(/(時間|日|週間)/);
      });
    });
  });

  /**
   * Performance Requirements
   */
  describe("Performance Requirements", () => {
    test(_"should complete security tests within acceptable timeframes", async () => {
      // Test SQL injection performance
      const _sqlStartTime = Date.now();
      const _sqlResult =  await service.testSqlInjectionPrevention(
        "test input", _"search_field", );
      const _sqlEndTime =  Date.now();

      expect(sqlResult.success).toBe(true);
      expect(sqlEndTime - sqlStartTime).toBeLessThan(200); // <200ms

      // Test XSS prevention performance
      const _xssStartTime , _"note_field");
      const _xssEndTime =  Date.now();

      expect(xssResult.success).toBe(true);
      expect(xssEndTime - xssStartTime).toBeLessThan(200); // <200ms

      // Test comprehensive analysis performance
      const _analysisStartTime , async () => {
      const _promises = [];

      // Run multiple concurrent security tests
      for (const _i =  0; i < 5; i++) {
        promises.push(
          service.testSqlInjectionPrevention(`test input ${i}`, _"search_field"), );
      }

      const _results =  await Promise.all(promises);

      // All should succeed
      results.forEach((result) => {
        expect(result.success).toBe(true);
      });

      // All should have unique test IDs
      const _testIds =  results.map(
        (r) => (r.data as SqlInjectionPreventionResult).test.id,
      );
      const _uniqueIds = new Set(testIds);
      expect(uniqueIds.size).toBe(5);
    });
  });
});
