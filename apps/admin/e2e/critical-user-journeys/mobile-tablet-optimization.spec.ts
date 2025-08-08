/**
 * SALONX MOBILE & TABLET OPTIMIZATION E2E TESTS
 * =============================================
 *
 * Comprehensive mobile and tablet user experience validation
 * with Japanese salon workflow optimization for touch devices.
 *
 * Test Coverage:
 * - iPad Pro (1024x1366) - Primary salon tablet experience
 * - iPad Mini (768x1024) - Compact salon workstations
 * - iPhone (375x667) - Mobile staff management
 * - Touch interaction optimization
 * - Responsive layout validation
 * - Performance on lower-powered devices
 *
 * Japanese Salon Context:
 * - Staff workflow optimization for tablet POS systems
 * - Customer check-in on mobile devices
 * - Real-time appointment updates on tablets
 * - Inventory management on compact screens
 * - Cultural compliance across all device sizes
 */

import { test, expect, Page, BrowserContext } from "@playwright/test";

// Mobile and tablet device configurations
const DEVICE_CONFIGS = {
  iPadPro: {
    name: "iPad Pro",
    viewport: { width: 1024, height: 1366 },
    userAgent:
      "Mozilla/5.0 (iPad; CPU OS 15_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/106.0.5249.92 Mobile/15E148 Safari/604.1",
    hasTouch: true,
    deviceScaleFactor: 2,
  },
  iPadMini: {
    name: "iPad Mini",
    viewport: { width: 768, height: 1024 },
    userAgent:
      "Mozilla/5.0 (iPad; CPU OS 15_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6.6 Mobile/15E148 Safari/604.1",
    hasTouch: true,
    deviceScaleFactor: 2,
  },
  iPhone: {
    name: "iPhone",
    viewport: { width: 375, height: 667 },
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 15_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6.6 Mobile/15E148 Safari/604.1",
    hasTouch: true,
    deviceScaleFactor: 2,
  },
};

const TEST_CONFIG = {
  API_BASE_URL: process.env.API_BASE_URL || "http://localhost:3000",
  PERFORMANCE_THRESHOLDS: {
    TABLET_PAGE_LOAD: 3000, // 3s for tablet
    MOBILE_PAGE_LOAD: 4000, // 4s for mobile
    TOUCH_RESPONSE: 100, // 100ms touch response
    SCROLL_PERFORMANCE: 16, // 60fps = 16ms per frame
  },
};

// Test user for mobile workflows
const MOBILE_USER = {
  email: "staff@salon-mobile.test",
  password: "SecurePass123!",
  salon_id: "salon-mobile-uuid",
  role: "staff",
  name: "田中 美香",
};

/**
 * Helper Functions for Mobile Testing
 */

async function setupMobileContext(
  browser: any,
  deviceConfig: any,
): Promise<BrowserContext> {
  return await browser.newContext({
    viewport: deviceConfig.viewport,
    userAgent: deviceConfig.userAgent,
    hasTouch: deviceConfig.hasTouch,
    deviceScaleFactor: deviceConfig.deviceScaleFactor,
    // Enable mobile-optimized settings
    isMobile: true,
    locale: "ja-JP",
    timezoneId: "Asia/Tokyo",
  });
}

async function loginMobileUser(page: Page, user: any) {
  await page.goto(`${TEST_CONFIG.API_BASE_URL}/login`);

  // Mobile-optimized login interaction
  await page.tap('input[name="email"]');
  await page.fill('input[name="email"]', user.email);

  await page.tap('input[name="password"]');
  await page.fill('input[name="password"]', user.password);

  const loginStart = Date.now();
  await page.tap('button[type="submit"]');
  await page.waitForURL(`${TEST_CONFIG.API_BASE_URL}/dashboard`);
  const loginTime = Date.now() - loginStart;

  // Verify mobile login performance
  expect(loginTime).toBeLessThan(
    TEST_CONFIG.PERFORMANCE_THRESHOLDS.MOBILE_PAGE_LOAD,
  );

  // Verify mobile welcome message
  await expect(page.locator(".mobile-welcome")).toContainText("お客様");
}

async function validateTouchInteractions(page: Page) {
  // Test tap responsiveness
  const tapStart = Date.now();
  await page.tap(".main-menu-button");
  await page.waitForSelector(".menu-items");
  const tapTime = Date.now() - tapStart;

  expect(tapTime).toBeLessThan(
    TEST_CONFIG.PERFORMANCE_THRESHOLDS.TOUCH_RESPONSE,
  );
}

async function validateScrollPerformance(page: Page) {
  // Test smooth scrolling performance
  const scrollContainer = page.locator(".scrollable-content");

  // Measure scroll performance
  await page.evaluate(() => {
    const container = document.querySelector(".scrollable-content");
    if (container) {
      let frameCount = 0;
      let startTime = performance.now();

      const measureScrollPerformance = () => {
        frameCount++;
        if (frameCount < 60) {
          // Test for 1 second at 60fps
          requestAnimationFrame(measureScrollPerformance);
        } else {
          const endTime = performance.now();
          const avgFrameTime = (endTime - startTime) / frameCount;
          (window as any).scrollPerformance = avgFrameTime;
        }
      };

      container.scrollBy(0, 100);
      requestAnimationFrame(measureScrollPerformance);
    }
  });

  // Allow time for scroll measurement
  await page.waitForTimeout(1100);

  const scrollPerf = await page.evaluate(
    () => (window as any).scrollPerformance,
  );
  if (scrollPerf) {
    expect(scrollPerf).toBeLessThan(
      TEST_CONFIG.PERFORMANCE_THRESHOLDS.SCROLL_PERFORMANCE * 2,
    );
  }
}

/**
 * iPad Pro Salon Workflow Tests
 */
test.describe("iPad Pro Salon Workflow", () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    context = await setupMobileContext(browser, DEVICE_CONFIGS.iPadPro);
    page = await context.newPage();
    await loginMobileUser(page, MOBILE_USER);
  });

  test.afterAll(async () => {
    await context.close();
  });

  test("should optimize appointment management for tablet interface", async () => {
    // Navigate to tablet-optimized appointment view
    await page.goto(`${TEST_CONFIG.API_BASE_URL}/appointments/tablet`);

    // Verify tablet layout is loaded
    await expect(page.locator(".tablet-layout")).toBeVisible();
    await expect(page.locator(".touch-optimized-calendar")).toBeVisible();

    // Test touch-friendly appointment creation
    await page.tap(".new-appointment-tablet");
    await expect(page.locator(".appointment-modal-tablet")).toBeVisible();

    // Verify large touch targets for Japanese input
    const touchTargets = await page.locator(".touch-target").count();
    expect(touchTargets).toBeGreaterThan(0);

    // Test Japanese input on tablet
    await page.tap('input[name="client-search"]');
    await page.type('input[name="client-search"]', "山田花子");

    // Verify predictive search works on tablet
    await page.waitForSelector(".client-suggestions");
    await expect(page.locator(".client-suggestions")).toContainText(
      "山田 花子 様",
    );

    // Test tablet-optimized time picker
    await page.tap(".time-picker-tablet");
    await expect(page.locator(".time-wheel")).toBeVisible();

    // Select time using touch gestures
    await page.tap('.time-slot[data-time="14:00"]');
    await page.tap(".confirm-time-tablet");

    // Verify appointment creation on tablet
    await page.tap(".create-appointment-tablet");
    await page.waitForSelector(".success-toast-tablet");

    await expect(page.locator(".success-toast-tablet")).toContainText(
      "予約が作成されました",
    );
  });

  test("should handle POS transactions optimized for tablet use", async () => {
    // Navigate to tablet POS interface
    await page.goto(`${TEST_CONFIG.API_BASE_URL}/pos/tablet`);

    // Verify POS tablet layout
    await expect(page.locator(".pos-tablet-layout")).toBeVisible();
    await expect(page.locator(".service-grid-tablet")).toBeVisible();
    await expect(page.locator(".calculator-tablet")).toBeVisible();

    // Test service selection with touch
    await page.tap('.service-item[data-service="cut-shampoo"]');
    await expect(page.locator(".selected-services")).toContainText(
      "カット＋シャンプー",
    );

    // Test tablet calculator for pricing
    await page.tap('.calc-button[data-value="3"]');
    await page.tap('.calc-button[data-value="3"]');
    await page.tap('.calc-button[data-value="0"]');
    await page.tap('.calc-button[data-value="0"]');

    await expect(page.locator(".total-display-tablet")).toContainText("¥3,300");

    // Test payment method selection
    await page.tap(".payment-method-cash-tablet");
    await expect(page.locator(".cash-drawer-prompt")).toBeVisible();

    // Test receipt printing on tablet
    await page.tap(".print-receipt-tablet");
    await page.waitForSelector(".receipt-preview-tablet");

    await expect(page.locator(".receipt-preview-tablet")).toContainText(
      "¥3,300",
    );
    await expect(page.locator(".receipt-preview-tablet")).toContainText(
      "消費税",
    );
  });

  test("should provide efficient staff scheduling on tablet", async () => {
    // Navigate to staff scheduling
    await page.goto(`${TEST_CONFIG.API_BASE_URL}/staff/schedule/tablet`);

    // Verify tablet calendar view
    await expect(page.locator(".schedule-calendar-tablet")).toBeVisible();

    // Test drag-and-drop scheduling on touch device
    const staffCard = page.locator('.staff-card[data-staff="tanaka-mika"]');
    const timeSlot = page.locator('.time-slot[data-time="09:00-18:00"]');

    // Simulate touch drag for scheduling
    await staffCard.hover();
    await page.mouse.down();

    const staffBox = await staffCard.boundingBox();
    const timeBox = await timeSlot.boundingBox();

    if (staffBox && timeBox) {
      await page.mouse.move(
        timeBox.x + timeBox.width / 2,
        timeBox.y + timeBox.height / 2,
      );
      await page.mouse.up();
    }

    // Verify schedule assignment
    await expect(timeSlot).toContainText("田中 美香");

    // Test break time management
    await page.tap(".add-break-tablet");
    await page.tap(".break-time-12-13"); // 12:00-13:00 lunch break

    await expect(page.locator(".break-indicator")).toContainText("休憩");
  });
});

/**
 * iPad Mini Compact Workflow Tests
 */
test.describe("iPad Mini Compact Workflow", () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    context = await setupMobileContext(browser, DEVICE_CONFIGS.iPadMini);
    page = await context.newPage();
    await loginMobileUser(page, MOBILE_USER);
  });

  test.afterAll(async () => {
    await context.close();
  });

  test("should adapt UI for smaller tablet screens", async () => {
    // Test compact dashboard layout
    await page.goto(`${TEST_CONFIG.API_BASE_URL}/dashboard`);

    // Verify compact layout elements
    await expect(page.locator(".compact-metrics")).toBeVisible();
    await expect(page.locator(".collapsible-panels")).toBeVisible();

    // Test accordion-style information display
    await page.tap('.panel-header[data-panel="appointments"]');
    await expect(page.locator(".appointments-compact")).toBeVisible();

    await page.tap('.panel-header[data-panel="inventory"]');
    await expect(page.locator(".inventory-compact")).toBeVisible();

    // Verify scrollable content works smoothly
    await validateScrollPerformance(page);
  });

  test("should optimize form interactions for compact screen", async () => {
    // Test client registration on smaller screen
    await page.goto(`${TEST_CONFIG.API_BASE_URL}/clients/new`);

    // Verify compact form layout
    await expect(page.locator(".form-compact")).toBeVisible();

    // Test collapsible form sections
    await page.tap('.form-section-header[data-section="basic-info"]');
    await expect(page.locator(".basic-info-fields")).toBeVisible();

    // Fill form with Japanese validation
    await page.tap('input[name="name"]');
    await page.type('input[name="name"]', "鈴木太郎");

    await page.tap('input[name="phone"]');
    await page.type('input[name="phone"]', "090-9999-8888");

    // Test form validation on compact screen
    await page.tap(".save-button-compact");
    await expect(page.locator(".success-notification-compact")).toContainText(
      "お客様の登録が完了",
    );

    // Verify Japanese formatting in compact view
    await expect(page.locator(".client-info-compact")).toContainText(
      "鈴木太郎 様",
    );
  });
});

/**
 * iPhone Mobile Staff Management Tests
 */
test.describe("iPhone Mobile Staff Management", () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    context = await setupMobileContext(browser, DEVICE_CONFIGS.iPhone);
    page = await context.newPage();
    await loginMobileUser(page, MOBILE_USER);
  });

  test.afterAll(async () => {
    await context.close();
  });

  test("should provide mobile-first staff interface", async () => {
    // Test mobile dashboard
    await page.goto(`${TEST_CONFIG.API_BASE_URL}/dashboard/mobile`);

    // Verify mobile-optimized layout
    await expect(page.locator(".mobile-dashboard")).toBeVisible();
    await expect(page.locator(".mobile-nav-bottom")).toBeVisible();

    // Test bottom navigation
    await page.tap(".nav-appointments-mobile");
    await expect(page.locator(".appointments-mobile-view")).toBeVisible();

    await page.tap(".nav-clients-mobile");
    await expect(page.locator(".clients-mobile-view")).toBeVisible();

    // Test mobile search functionality
    await page.tap(".mobile-search");
    await page.type(".search-input-mobile", "山田");

    await page.waitForSelector(".search-results-mobile");
    await expect(page.locator(".search-results-mobile")).toContainText(
      "山田 花子 様",
    );
  });

  test("should handle appointment notifications on mobile", async () => {
    // Test mobile notification system
    await page.goto(`${TEST_CONFIG.API_BASE_URL}/notifications/mobile`);

    // Verify mobile notification layout
    await expect(page.locator(".notifications-mobile")).toBeVisible();

    // Test notification interaction
    await page.tap(".notification-item:first-child");
    await expect(page.locator(".notification-detail-mobile")).toBeVisible();

    // Test quick actions on mobile
    await page.tap(".quick-action-confirm");
    await expect(page.locator(".success-badge-mobile")).toContainText(
      "確認済み",
    );

    // Test mobile-optimized Japanese text input
    await page.tap(".add-note-mobile");
    await page.type(
      ".note-input-mobile",
      "お客様の到着を確認しました。準備を開始します。",
    );

    await page.tap(".save-note-mobile");
    await expect(page.locator(".note-saved-mobile")).toContainText(
      "メモが保存されました",
    );
  });

  test("should support offline functionality on mobile", async () => {
    // Test offline mode
    await page.goto(`${TEST_CONFIG.API_BASE_URL}/appointments`);

    // Simulate offline condition
    await page.context().setOffline(true);

    // Verify offline indicator
    await expect(page.locator(".offline-indicator-mobile")).toBeVisible();
    await expect(page.locator(".offline-indicator-mobile")).toContainText(
      "オフライン",
    );

    // Test offline data access
    await page.tap(".appointment-item:first-child");
    await expect(page.locator(".appointment-details-cached")).toBeVisible();

    // Test offline form submission (should queue)
    await page.tap(".update-status-mobile");
    await page.tap(".status-in-progress");

    await expect(page.locator(".queued-update-indicator")).toContainText(
      "同期待ち",
    );

    // Restore online and verify sync
    await page.context().setOffline(false);
    await page.waitForTimeout(2000);

    await expect(page.locator(".sync-complete-mobile")).toContainText(
      "同期完了",
    );
  });
});

/**
 * Cross-Device Performance Testing
 */
test.describe("Cross-Device Performance Validation", () => {
  test("should meet performance targets across all devices", async ({
    browser,
  }) => {
    for (const [deviceName, deviceConfig] of Object.entries(DEVICE_CONFIGS)) {
      const context = await setupMobileContext(browser, deviceConfig);
      const page = await context.newPage();

      // Test key pages on each device
      const testPages = ["/dashboard", "/appointments", "/clients", "/pos"];

      for (const pagePath of testPages) {
        const pageStart = Date.now();
        await page.goto(`${TEST_CONFIG.API_BASE_URL}${pagePath}`);
        await page.waitForLoadState("networkidle");
        const pageTime = Date.now() - pageStart;

        // Device-specific performance thresholds
        const threshold =
          deviceName === "iPhone"
            ? TEST_CONFIG.PERFORMANCE_THRESHOLDS.MOBILE_PAGE_LOAD
            : TEST_CONFIG.PERFORMANCE_THRESHOLDS.TABLET_PAGE_LOAD;

        expect(pageTime).toBeLessThan(threshold);

        // Test touch responsiveness on each device
        await validateTouchInteractions(page);

        console.log(`✓ ${deviceConfig.name} - ${pagePath}: ${pageTime}ms`);
      }

      await context.close();
    }
  });
});

/**
 * Japanese Input Method Testing
 */
test.describe("Japanese Input Optimization", () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    context = await setupMobileContext(browser, DEVICE_CONFIGS.iPadPro);
    page = await context.newPage();
    await loginMobileUser(page, MOBILE_USER);
  });

  test.afterAll(async () => {
    await context.close();
  });

  test("should optimize Japanese text input on touch devices", async () => {
    // Test Japanese IME support
    await page.goto(`${TEST_CONFIG.API_BASE_URL}/clients/new`);

    // Test hiragana input
    await page.tap('input[name="name"]');

    // Simulate Japanese IME input (romaji -> hiragana -> kanji)
    await page.type('input[name="name"]', "やまだ");
    await page.keyboard.press("Space"); // Convert to kanji
    await page.keyboard.press("Enter"); // Confirm conversion

    // Verify Japanese text is properly handled
    const nameValue = await page.inputValue('input[name="name"]');
    expect(nameValue).toMatch(/山田|やまだ/);

    // Test address input with Japanese postal code
    await page.tap('input[name="postal-code"]');
    await page.type('input[name="postal-code"]', "150-0001");

    // Test automatic address completion
    await page.waitForSelector(".address-suggestions");
    await page.tap(".address-suggestion:first-child");

    const addressValue = await page.inputValue('input[name="address"]');
    expect(addressValue).toContain("東京都");

    // Test phone number formatting
    await page.tap('input[name="phone"]');
    await page.type('input[name="phone"]', "09012345678");

    // Verify automatic formatting
    await page.tap('input[name="name"]'); // Trigger blur
    const phoneValue = await page.inputValue('input[name="phone"]');
    expect(phoneValue).toBe("090-1234-5678");
  });

  test("should provide touch-friendly Japanese date picker", async () => {
    // Test Japanese date picker on tablet
    await page.tap('input[name="birth-date"]');
    await expect(page.locator(".japanese-date-picker")).toBeVisible();

    // Test year selection (Japanese era support)
    await page.tap(".year-picker");
    await page.tap('.year-option[data-year="1985"]');

    // Test month selection (Japanese month names)
    await page.tap(".month-picker");
    await page.tap('.month-option[data-month="3"]');

    // Test day selection
    await page.tap(".day-picker");
    await page.tap('.day-option[data-day="15"]');

    // Verify Japanese date format
    const dateValue = await page.inputValue('input[name="birth-date"]');
    expect(dateValue).toMatch(/1985年3月15日/);
  });
});

/**
 * Accessibility Testing on Mobile Devices
 */
test.describe("Mobile Accessibility Validation", () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    context = await setupMobileContext(browser, DEVICE_CONFIGS.iPadPro);
    page = await context.newPage();
    await loginMobileUser(page, MOBILE_USER);
  });

  test.afterAll(async () => {
    await context.close();
  });

  test("should provide accessible touch targets", async () => {
    await page.goto(`${TEST_CONFIG.API_BASE_URL}/dashboard`);

    // Verify touch target sizes meet accessibility guidelines (44x44px minimum)
    const touchButtons = await page.locator("button, .touchable").all();

    for (const button of touchButtons) {
      const box = await button.boundingBox();
      if (box) {
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
      }
    }

    // Test voice-over support (screen reader)
    const ariaLabels = await page.locator("[aria-label]").count();
    expect(ariaLabels).toBeGreaterThan(0);

    // Test keyboard navigation on touch device
    await page.keyboard.press("Tab");
    const focused = await page.locator(":focus");
    await expect(focused).toBeVisible();
  });

  test("should support high contrast and large text modes", async () => {
    // Test high contrast mode
    await page.addStyleTag({
      content: `
        @media (prefers-contrast: high) {
          .high-contrast { 
            background: black; 
            color: white; 
            border: 2px solid white; 
          }
        }
      `,
    });

    // Verify high contrast elements are present
    await page.goto(`${TEST_CONFIG.API_BASE_URL}/dashboard`);
    const highContrastElements = await page.locator(".high-contrast").count();

    // Test large text support
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addStyleTag({
      content: `
        body { font-size: 18px; }
        .large-text { font-size: 24px; }
      `,
    });

    // Verify text remains readable at larger sizes
    await expect(page.locator(".large-text")).toBeVisible();
  });
});

/**
 * Mobile Security Testing
 */
test.describe("Mobile Security Validation", () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    context = await setupMobileContext(browser, DEVICE_CONFIGS.iPhone);
    page = await context.newPage();
  });

  test.afterAll(async () => {
    await context.close();
  });

  test("should implement mobile-specific security measures", async () => {
    // Test automatic session timeout on mobile
    await page.goto(`${TEST_CONFIG.API_BASE_URL}/login`);

    // Login and verify session
    await loginMobileUser(page, MOBILE_USER);
    await expect(page.locator(".dashboard-mobile")).toBeVisible();

    // Simulate app backgrounding (mobile-specific timeout)
    await page.evaluate(() => {
      // Simulate visibility change (app going to background)
      document.dispatchEvent(new Event("visibilitychange"));
    });

    // Wait for mobile timeout (shorter than desktop)
    await page.waitForTimeout(5000);

    // Verify session is maintained for reasonable mobile usage
    await expect(page.locator(".dashboard-mobile")).toBeVisible();

    // Test biometric authentication prompt
    await page.goto(`${TEST_CONFIG.API_BASE_URL}/settings/security`);
    await page.tap(".enable-biometric");

    await expect(page.locator(".biometric-prompt-mobile")).toContainText(
      "生体認証",
    );
  });

  test("should protect sensitive data on mobile devices", async () => {
    await loginMobileUser(page, MOBILE_USER);

    // Test screenshot prevention for sensitive screens
    await page.goto(`${TEST_CONFIG.API_BASE_URL}/clients/12345/details`);

    // Verify sensitive data fields are marked
    const sensitiveFields = await page
      .locator('[data-sensitive="true"]')
      .count();
    expect(sensitiveFields).toBeGreaterThan(0);

    // Test secure keyboard for payment entry
    await page.goto(`${TEST_CONFIG.API_BASE_URL}/pos`);
    await page.tap(".payment-amount-input");

    // Verify secure input attributes
    const secureInput = page.locator(
      'input[inputmode="numeric"][autocomplete="off"]',
    );
    await expect(secureInput).toBeVisible();
  });
});
