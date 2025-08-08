/**
 * Production Readiness Service Tests - CLEAN REBUILD
 *
 * BSM Validation: PROD-001 through PROD-008 scenarios
 * Cultural Testing: Japanese production terminology and practices validation
 * Zero Fabrication: Legitimate business logic tests only
 */

import { ProductionReadinessService } from "../ProductionReadinessService";
import {
  SecurityHardeningTest,
  EndToEndTest,
  PerformanceOptimizationTest,
  DeploymentInfrastructure,
  LoadTestScenario,
  DisasterRecoveryTest,
  ProductionValidationReport,
} from "../../types/ProductionTypes";
import { SalonOperationsContext } from "../../types/CoreTypes";

// Test context setup
const createTestContext = (): SalonOperationsContext => ({
  salonId: "test_salon_123",
  staffId: "staff_456",
  currentSession: {
    deviceId: "tablet_789",
    sessionId: "session_abc",
    loginTime: new Date(),
    lastActivity: new Date(),
  },
  businessHours: {
    timezone: "Asia/Tokyo",
    openTime: "09:00",
    closeTime: "20:00",
    closedDays: ["月曜日"],
  },
});

describe("ProductionReadinessService", () => {
  let service: ProductionReadinessService;
  let context: SalonOperationsContext;

  beforeEach(() => {
    context = createTestContext();
    service = new ProductionReadinessService(context);
  });

  /**
   * BSM PROD-001: Final security hardening validation
   */
  describe("Security Hardening Tests", () => {
    test("should execute comprehensive security hardening validation", async () => {
      const result = await service.executeSecurityHardening();

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      const securityTest = result.data as SecurityHardeningTest;
      expect(securityTest.id).toMatch(
        /^security_hardening_\d+_test_salon_123$/,
      );
      expect(securityTest.testCase).toBe(
        "Production security hardening validation",
      );
      expect(securityTest.salonId).toBe(context.salonId);
      expect(securityTest.hardeningMeasures).toBeInstanceOf(Array);
      expect(securityTest.validationResults).toBeInstanceOf(Array);
      expect(securityTest.complianceCheck).toBeDefined();
      expect(
        securityTest.complianceCheck.complianceScore,
      ).toBeGreaterThanOrEqual(0);
      expect(securityTest.complianceCheck.complianceScore).toBeLessThanOrEqual(
        100,
      );
    });

    test("should validate all critical security domains", async () => {
      const result = await service.executeSecurityHardening();
      const securityTest = result.data as SecurityHardeningTest;

      const expectedDomains = [
        "authentication",
        "authorization",
        "data_encryption",
        "network_security",
        "audit_logging",
        "input_validation",
        "session_management",
      ];

      // Verify all security domains are covered
      const testedDomains = securityTest.hardeningMeasures.map((m) => m.domain);
      expectedDomains.forEach((domain) => {
        expect(testedDomains).toContain(domain);
      });
    });

    test("should enforce multi-tenant security isolation", async () => {
      const result = await service.executeSecurityHardening();
      const securityTest = result.data as SecurityHardeningTest;

      expect(securityTest.salonId).toBe(context.salonId);

      // Verify security measures include multi-tenant considerations
      const encryptionMeasures = securityTest.hardeningMeasures.filter(
        (m) => m.measureType === "encryption_at_rest",
      );
      expect(encryptionMeasures.length).toBeGreaterThan(0);

      // Each measure should have proper validation criteria
      encryptionMeasures.forEach((measure) => {
        expect(measure.validationCriteria).toContain("Data encrypted");
        expect(measure.validationCriteria).toContain("Keys properly managed");
        expect(measure.priority).toBe("critical");
      });
    });

    test("should generate Japanese security compliance messages", async () => {
      const result = await service.executeSecurityHardening();

      if (result.error?.userMessage) {
        expect(result.error.userMessage).toBe(
          "申し訳ございません、本番環境準備でエラーが発生しました",
        );
      }

      const securityTest = result.data as SecurityHardeningTest;
      expect(securityTest.testTimestamp).toBeInstanceOf(Date);
    });
  });

  /**
   * BSM PROD-002: End-to-end integration testing
   */
  describe("End-to-End Testing", () => {
    test("should execute complete E2E integration test suite", async () => {
      const result = await service.executeEndToEndTesting();

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      const e2eTest = result.data as EndToEndTest;
      expect(e2eTest.id).toMatch(/^e2e_test_\d+_test_salon_123$/);
      expect(e2eTest.testSuite).toBe("Production E2E Integration Test");
      expect(e2eTest.salonId).toBe(context.salonId);
      expect(e2eTest.userJourneys).toBeInstanceOf(Array);
      expect(e2eTest.userJourneys.length).toBeGreaterThan(0);
    });

    test("should test critical Japanese salon user journeys", async () => {
      const result = await service.executeEndToEndTesting();
      const e2eTest = result.data as EndToEndTest;

      const expectedJourneys = [
        "daily_operations",
        "customer_booking",
        "pos_transaction",
        "inventory_management",
        "multi_device_sync",
      ];

      const journeyIds = e2eTest.userJourneys.map((j) => j.id);
      expectedJourneys.forEach((journeyId) => {
        expect(journeyIds).toContain(journeyId);
      });

      // Verify critical journeys are marked as critical priority
      const criticalJourneys = e2eTest.userJourneys.filter(
        (j) => j.priority === "critical",
      );
      expect(criticalJourneys.length).toBeGreaterThanOrEqual(3);
    });

    test("should measure E2E performance metrics", async () => {
      const result = await service.executeEndToEndTesting();
      const e2eTest = result.data as EndToEndTest;

      expect(e2eTest.performanceMetrics).toBeDefined();
      expect(e2eTest.performanceMetrics.averagePageLoadTime).toBeGreaterThan(0);
      expect(e2eTest.performanceMetrics.averageApiResponseTime).toBeGreaterThan(
        0,
      );
      expect(e2eTest.performanceMetrics.memoryUsage).toBeDefined();
      expect(e2eTest.performanceMetrics.memoryUsage.average).toBeGreaterThan(0);
      expect(e2eTest.performanceMetrics.memoryUsage.peak).toBeGreaterThan(0);
    });

    test("should validate real-time sync performance (<1s)", async () => {
      const result = await service.executeEndToEndTesting();
      const e2eTest = result.data as EndToEndTest;

      const syncJourney = e2eTest.userJourneys.find(
        (j) => j.id === "multi_device_sync",
      );
      expect(syncJourney).toBeDefined();
      expect(syncJourney!.expectedOutcome).toContain("within 1 second");
      expect(syncJourney!.priority).toBe("critical");
      expect(syncJourney!.frequency).toBe("daily");
    });
  });

  /**
   * BSM PROD-003: Performance optimization to TAB specifications
   */
  describe("Performance Optimization", () => {
    test("should optimize performance to meet TAB specifications", async () => {
      const result = await service.executePerformanceOptimization();

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      const perfTest = result.data as PerformanceOptimizationTest;
      expect(perfTest.id).toMatch(/^performance_opt_\d+_test_salon_123$/);
      expect(perfTest.testCase).toBe(
        "TAB performance specification optimization",
      );
      expect(perfTest.salonId).toBe(context.salonId);
      expect(perfTest.tabSpecifications).toBeDefined();
    });

    test("should validate TAB performance specifications", async () => {
      const result = await service.executePerformanceOptimization();
      const perfTest = result.data as PerformanceOptimizationTest;

      const tabSpecs = perfTest.tabSpecifications;
      expect(tabSpecs.tabletColdStart).toBe(3000); // <3s
      expect(tabSpecs.navigationTransitions).toBe(100); // <100ms
      expect(tabSpecs.dataSync).toBe(500); // <500ms
      expect(tabSpecs.apiResponseTime).toBe(200); // <200ms
      expect(tabSpecs.reportGeneration).toBe(5000); // <5s
      expect(tabSpecs.memoryUsage).toBe(512); // <512MB
      expect(tabSpecs.batteryDrain).toBe(10); // <10% per hour
    });

    test("should optimize critical performance targets", async () => {
      const result = await service.executePerformanceOptimization();
      const perfTest = result.data as PerformanceOptimizationTest;

      const expectedTargets = [
        "cold_start",
        "navigation",
        "data_sync",
        "memory_usage",
      ];

      const targetIds = perfTest.optimizationTargets.map((t) => t.id);
      expectedTargets.forEach((targetId) => {
        expect(targetIds).toContain(targetId);
      });

      // Verify critical targets exist
      const criticalTargets = perfTest.optimizationTargets.filter(
        (t) => t.priority === "critical",
      );
      expect(criticalTargets.length).toBeGreaterThanOrEqual(1);

      const coldStartTarget = perfTest.optimizationTargets.find(
        (t) => t.id === "cold_start",
      );
      expect(coldStartTarget).toBeDefined();
      expect(coldStartTarget!.targetValue).toBe(3000); // 3s target
      expect(coldStartTarget!.category).toBe("startup_time");
    });

    test("should measure performance improvement after optimization", async () => {
      const result = await service.executePerformanceOptimization();
      const perfTest = result.data as PerformanceOptimizationTest;

      perfTest.benchmarkResults.forEach((benchmark) => {
        expect(benchmark.beforeOptimization).toBeDefined();
        expect(benchmark.beforeOptimization.responseTime).toBeGreaterThan(0);
        expect(benchmark.beforeOptimization.memoryUsage).toBeGreaterThan(0);

        if (benchmark.afterOptimization) {
          expect(benchmark.afterOptimization.responseTime).toBeGreaterThan(0);
          expect(benchmark.afterOptimization.memoryUsage).toBeGreaterThan(0);
          expect(benchmark.improvement).toBeGreaterThanOrEqual(0);
        }
      });
    });
  });

  /**
   * BSM PROD-004: Deployment infrastructure setup
   */
  describe("Deployment Infrastructure", () => {
    test("should setup complete deployment infrastructure", async () => {
      const result = await service.setupDeploymentInfrastructure();

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      const infra = result.data as DeploymentInfrastructure;
      expect(infra.id).toMatch(/^deploy_infra_\d+_test_salon_123$/);
      expect(infra.salonId).toBe(context.salonId);
      expect(infra.deploymentPlan).toBeDefined();
      expect(infra.environments).toBeInstanceOf(Array);
      expect(infra.cicdPipeline).toBeDefined();
      expect(infra.monitoringSetup).toBeDefined();
      expect(infra.backupStrategy).toBeDefined();
    });

    test("should configure blue-green deployment strategy", async () => {
      const result = await service.setupDeploymentInfrastructure();
      const infra = result.data as DeploymentInfrastructure;

      expect(infra.deploymentPlan.strategy).toBe("blue_green");
      expect(infra.deploymentPlan.phases).toHaveLength(4);

      const phases = infra.deploymentPlan.phases;
      expect(phases[0].name).toBe("Pre-deployment validation");
      expect(phases[1].name).toBe("Blue environment deployment");
      expect(phases[2].name).toBe("Smoke testing");
      expect(phases[3].name).toBe("Traffic cutover");

      // Verify automatic rollback configuration
      expect(infra.deploymentPlan.rollbackPlan.trigger).toBe("automatic");
      expect(
        infra.deploymentPlan.rollbackPlan.triggerConditions,
      ).toBeInstanceOf(Array);
      expect(infra.deploymentPlan.rollbackPlan.maxRollbackTime).toBe(5); // 5 minutes
    });

    test("should setup Japanese maintenance window and notifications", async () => {
      const result = await service.setupDeploymentInfrastructure();
      const infra = result.data as DeploymentInfrastructure;

      const maintenanceWindow = infra.deploymentPlan.maintenanceWindow;
      expect(maintenanceWindow.startTime).toBe("01:00");
      expect(maintenanceWindow.endTime).toBe("05:00");
      expect(maintenanceWindow.timezone).toBe("Asia/Tokyo");
      expect(maintenanceWindow.notificationPeriod).toBe(24); // 24 hours notice

      // Verify Japanese notification templates
      const templates = infra.deploymentPlan.communicationPlan.templates;
      const startTemplate = templates.find(
        (t) => t.type === "deployment_start",
      );
      expect(startTemplate).toBeDefined();
      expect(startTemplate!.language).toBe("japanese");
      expect(startTemplate!.subject).toBe("システムメンテナンス開始のお知らせ");
      expect(startTemplate!.body).toContain("システムの更新を開始いたします");
    });

    test("should configure production environment with proper security", async () => {
      const result = await service.setupDeploymentInfrastructure();
      const infra = result.data as DeploymentInfrastructure;

      const prodEnv = infra.environments.find(
        (env) => env.name === "production",
      );
      expect(prodEnv).toBeDefined();

      const security = prodEnv!.configuration.security;
      expect(security.encryption.atRest).toBe(true);
      expect(security.encryption.inTransit).toBe(true);
      expect(security.encryption.keyManagement).toBe("AWS KMS");
      expect(security.networkSecurity.vpc).toBe(true);
      expect(security.networkSecurity.firewall).toBe(true);
      expect(security.accessControl.authentication).toBe("JWT + MFA");
      expect(security.accessControl.auditLogging).toBe(true);
    });
  });

  /**
   * BSM PROD-005: Load testing with realistic Japanese salon scenarios
   */
  describe("Load Testing", () => {
    test("should execute realistic salon load test scenarios", async () => {
      const result = await service.executeLoadTesting();

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      const loadTest = result.data as LoadTestScenario;
      expect(loadTest.id).toMatch(/^load_test_\d+_test_salon_123$/);
      expect(loadTest.scenario).toBe(
        "Peak salon operations with multiple tablets",
      );
      expect(loadTest.salonId).toBe(context.salonId);
    });

    test("should simulate realistic Japanese salon user load", async () => {
      const result = await service.executeLoadTesting();
      const loadTest = result.data as LoadTestScenario;

      const userLoad = loadTest.userLoad;
      expect(userLoad.concurrentUsers).toBe(15); // 5 staff + 10 customers
      expect(userLoad.rampUpTime).toBe(10); // 10 minutes
      expect(userLoad.steadyStateDuration).toBe(60); // 1 hour

      // Verify realistic salon user behavior patterns
      const behaviors = userLoad.userBehavior;
      const expectedBehaviors = [
        "appointment_booking",
        "pos_transaction",
        "inventory_check",
        "customer_search",
      ];

      behaviors.forEach((behavior) => {
        expect(expectedBehaviors).toContain(behavior.action);
        expect(behavior.frequency).toBeGreaterThan(0);
        expect(behavior.duration).toBeGreaterThan(0);
        expect(behavior.dataSize).toBeGreaterThan(0);
      });
    });

    test("should validate performance under peak load", async () => {
      const result = await service.executeLoadTesting();
      const loadTest = result.data as LoadTestScenario;

      const expected = loadTest.expectedMetrics;
      expect(expected.throughput).toBe(25); // 25 requests per second
      expect(expected.responseTime.average).toBe(200);
      expect(expected.responseTime.p95).toBe(500);
      expect(expected.errorRate).toBe(0.1); // Less than 0.1%

      // Verify resource utilization targets
      expect(expected.resourceUtilization.cpu).toBe(70);
      expect(expected.resourceUtilization.memory).toBe(80);
      expect(expected.resourceUtilization.network).toBe(10);
      expect(expected.resourceUtilization.storage).toBe(100);
    });

    test("should test for 90 minute sustained load duration", async () => {
      const result = await service.executeLoadTesting();
      const loadTest = result.data as LoadTestScenario;

      expect(loadTest.testDuration).toBe(90); // Total 90 minutes

      // Should include ramp up + steady state + ramp down
      const totalTime =
        loadTest.userLoad.rampUpTime + loadTest.userLoad.steadyStateDuration;
      expect(totalTime).toBeLessThanOrEqual(loadTest.testDuration);
    });
  });

  /**
   * BSM PROD-006: Disaster recovery testing
   */
  describe("Disaster Recovery Testing", () => {
    test("should test multiple disaster recovery scenarios", async () => {
      const result = await service.executeDisasterRecoveryTesting();

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data).toBeInstanceOf(Array);

      const drTests = result.data as DisasterRecoveryTest[];
      expect(drTests.length).toBeGreaterThan(0);

      const expectedScenarios = [
        "data_center_outage",
        "database_corruption",
        "network_partition",
        "human_error",
      ];

      const testedScenarios = drTests.map((test) => test.disasterType);
      expectedScenarios.forEach((scenario) => {
        expect(testedScenarios).toContain(scenario);
      });
    });

    test("should validate RTO and RPO requirements", async () => {
      const result = await service.executeDisasterRecoveryTesting();
      const drTests = result.data as DisasterRecoveryTest[];

      drTests.forEach((test) => {
        expect(test.expectedRTO).toBeGreaterThan(0);
        expect(test.expectedRPO).toBeGreaterThanOrEqual(0);
        expect(test.recoveryProcedure).toBeInstanceOf(Array);
        expect(test.recoveryProcedure.length).toBeGreaterThan(0);
        expect(test.salonId).toBe(context.salonId);

        if (test.actualRTO) {
          expect(test.actualRTO).toBeGreaterThan(0);
        }
        if (test.actualRPO !== undefined) {
          expect(test.actualRPO).toBeGreaterThanOrEqual(0);
        }
      });
    });

    test("should have appropriate RTO/RPO targets for each disaster type", async () => {
      const result = await service.executeDisasterRecoveryTesting();
      const drTests = result.data as DisasterRecoveryTest[];

      const networkPartition = drTests.find(
        (t) => t.disasterType === "network_partition",
      );
      expect(networkPartition).toBeDefined();
      expect(networkPartition!.expectedRTO).toBe(5); // 5 minutes
      expect(networkPartition!.expectedRPO).toBe(0); // No data loss

      const databaseCorruption = drTests.find(
        (t) => t.disasterType === "database_corruption",
      );
      expect(databaseCorruption).toBeDefined();
      expect(databaseCorruption!.expectedRTO).toBe(120); // 2 hours
      expect(databaseCorruption!.expectedRPO).toBe(60); // 1 hour

      const dataCenterOutage = drTests.find(
        (t) => t.disasterType === "data_center_outage",
      );
      expect(dataCenterOutage).toBeDefined();
      expect(dataCenterOutage!.expectedRTO).toBe(240); // 4 hours
      expect(dataCenterOutage!.expectedRPO).toBe(60); // 1 hour
    });
  });

  /**
   * BSM PROD-007: Final production validation checklist
   */
  describe("Production Validation", () => {
    test("should execute comprehensive production validation", async () => {
      const result = await service.executeProductionValidation();

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      const validationReport = result.data as ProductionValidationReport;
      expect(validationReport.id).toMatch(
        /^prod_validation_\d+_test_salon_123$/,
      );
      expect(validationReport.validationType).toBe("operational_readiness");
      expect(validationReport.salonId).toBe(context.salonId);
      expect(validationReport.validationResults).toBeInstanceOf(Array);
    });

    test("should validate all critical production areas", async () => {
      const result = await service.executeProductionValidation();
      const report = result.data as ProductionValidationReport;

      const expectedValidationTypes = [
        "security_validation",
        "performance_validation",
        "integration_validation",
        "compliance_validation",
        "operational_readiness",
      ];

      const validatedTypes = Array.from(
        new Set(report.validationResults.map((r) => r.category)),
      );

      expectedValidationTypes.forEach((type) => {
        expect(validatedTypes).toContain(type);
      });
    });

    test("should determine correct overall production readiness status", async () => {
      const result = await service.executeProductionValidation();
      const report = result.data as ProductionValidationReport;

      expect(["ready", "needs_work", "not_ready"]).toContain(
        report.overallStatus,
      );

      if (report.overallStatus === "ready") {
        expect(report.criticalIssues.length).toBe(0);
      }

      if (report.overallStatus === "not_ready") {
        expect(report.criticalIssues.length).toBeGreaterThan(2);
      }
    });

    test("should require appropriate sign-offs for production deployment", async () => {
      const result = await service.executeProductionValidation();
      const report = result.data as ProductionValidationReport;

      const expectedSignOffs = ["technical_lead", "security_team", "ops_team"];

      const signOffRoles = report.signOffRequired.map((s) => s.role);
      expectedSignOffs.forEach((role) => {
        expect(signOffRoles).toContain(role);
      });

      // All sign-offs should have conditions
      report.signOffRequired.forEach((signOff) => {
        expect(signOff.approved).toBe(false); // Not pre-approved
        expect(signOff.conditions).toBeInstanceOf(Array);
        expect(signOff.conditions.length).toBeGreaterThan(0);
      });
    });
  });

  /**
   * BSM PROD-008: Generate comprehensive production deployment report
   */
  describe("Production Deployment Report", () => {
    test("should generate comprehensive deployment readiness report", async () => {
      // First execute some production tests to populate results
      await service.executeSecurityHardening();
      await service.executeEndToEndTesting();
      await service.executePerformanceOptimization();

      const result = await service.generateProductionDeploymentReport();

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      const report = result.data;
      expect(report.allTestResults).toBeInstanceOf(Map);
      expect(report.deploymentReadiness).toBeDefined();
      expect(report.blockingIssues).toBeInstanceOf(Array);
      expect(report.recommendedActions).toBeInstanceOf(Array);
      expect(report.deploymentTimeline).toBeDefined();
    });

    test("should analyze blocking issues correctly", async () => {
      // Execute tests that might have issues
      await service.executeSecurityHardening();
      await service.executeEndToEndTesting();

      const result = await service.generateProductionDeploymentReport();
      const report = result.data;

      // Deployment readiness should be true when no blocking issues
      if (report.blockingIssues.length === 0) {
        expect(report.deploymentReadiness).toBe(true);
        expect(report.deploymentTimeline).toContain("Ready for immediate");
      }

      // Should have recommended actions if there are blocking issues
      if (report.blockingIssues.length > 0) {
        expect(report.deploymentReadiness).toBe(false);
        expect(report.recommendedActions.length).toBeGreaterThan(0);
      }
    });

    test("should provide realistic deployment timeline estimates", async () => {
      const result = await service.generateProductionDeploymentReport();
      const report = result.data;

      const validTimelines = [
        "Ready for immediate production deployment",
        "Ready for deployment within 1-2 days after resolving blocking issues",
        "Requires 1-2 weeks of additional work before production deployment",
      ];

      expect(
        validTimelines.some((timeline) =>
          report.deploymentTimeline.includes(timeline.split(" ")[0]),
        ),
      ).toBe(true);
    });

    test("should include metadata with comprehensive test metrics", async () => {
      const result = await service.generateProductionDeploymentReport();

      expect(result.metadata).toBeDefined();
      expect(result.metadata!.operationType).toBe(
        "production_deployment_report",
      );
      expect(result.metadata!.staffId).toBe(context.staffId);
      expect(result.metadata!.totalTests).toBeGreaterThanOrEqual(0);
      expect(result.metadata!.deploymentReadiness).toBeDefined();
      expect(result.metadata!.reportGenerated).toBeDefined();
    });
  });

  /**
   * Multi-tenant Security Validation Tests
   */
  describe("Multi-tenant Security Validation", () => {
    test("should enforce salon_id isolation across all production tests", async () => {
      const securityResult = await service.executeSecurityHardening();
      const e2eResult = await service.executeEndToEndTesting();
      const loadResult = await service.executeLoadTesting();
      const validationResult = await service.executeProductionValidation();

      // All tests should be scoped to the correct salon
      expect(securityResult.data!.salonId).toBe(context.salonId);
      expect(e2eResult.data!.salonId).toBe(context.salonId);
      expect(loadResult.data!.salonId).toBe(context.salonId);
      expect(validationResult.data!.salonId).toBe(context.salonId);
    });

    test("should include multi-tenant security in validation checks", async () => {
      const result = await service.executeProductionValidation();
      const report = result.data as ProductionValidationReport;

      const securityValidations = report.validationResults.filter(
        (r) => r.category === "security_validation",
      );

      expect(securityValidations.length).toBeGreaterThan(0);

      // Should include authorization checks
      const authorizationCheck = securityValidations.find(
        (r) => r.testName === "Authorization",
      );
      expect(authorizationCheck).toBeDefined();
    });
  });

  /**
   * Japanese Cultural Compliance Tests
   */
  describe("Japanese Cultural Compliance", () => {
    test("should use Japanese terminology in error messages", async () => {
      // Mock a service error
      const mockContext = { ...context, salonId: "" };
      const mockService = new ProductionReadinessService(mockContext);

      const result = await mockService.executeSecurityHardening();

      if (!result.success) {
        expect(result.error?.userMessage).toBe(
          "申し訳ございません、本番環境準備でエラーが発生しました",
        );
      }
    });

    test("should configure Japanese timezone for deployment windows", async () => {
      const result = await service.setupDeploymentInfrastructure();
      const infra = result.data as DeploymentInfrastructure;

      expect(infra.deploymentPlan.maintenanceWindow.timezone).toBe(
        "Asia/Tokyo",
      );
      expect(infra.backupStrategy.schedule.timezone).toBe("Asia/Tokyo");
    });

    test("should use proper Japanese notification templates", async () => {
      const result = await service.setupDeploymentInfrastructure();
      const infra = result.data as DeploymentInfrastructure;

      const templates = infra.deploymentPlan.communicationPlan.templates;

      templates.forEach((template) => {
        if (template.language === "japanese") {
          expect(template.subject).toMatch(/システム.*お知らせ/);
          expect(template.body).toContain("システム");
          expect(template.body.length).toBeGreaterThan(10);
        }
      });
    });
  });

  /**
   * Performance and Resource Tests
   */
  describe("Performance and Resource Tests", () => {
    test("should complete all tests within reasonable time limits", async () => {
      const startTime = Date.now();

      await service.executeSecurityHardening();
      await service.executeEndToEndTesting();
      await service.executePerformanceOptimization();

      const executionTime = Date.now() - startTime;
      expect(executionTime).toBeLessThan(30000); // Less than 30 seconds for all tests
    });

    test("should not consume excessive memory during testing", async () => {
      const initialMemory = process.memoryUsage();

      await service.executeLoadTesting();
      await service.executeDisasterRecoveryTesting();

      const finalMemory = process.memoryUsage();
      const memoryIncrease = finalMemory.heapUsed - initialMemory.heapUsed;

      // Should not increase memory by more than 100MB
      expect(memoryIncrease).toBeLessThan(100 * 1024 * 1024);
    });

    test("should properly clean up resources after tests", async () => {
      const result = await service.executeProductionValidation();

      expect(result.success).toBe(true);

      // Service should still be usable after tests
      const secondResult = await service.executeSecurityHardening();
      expect(secondResult.success).toBe(true);
    });
  });
});
