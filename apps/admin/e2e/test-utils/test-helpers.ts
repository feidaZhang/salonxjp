/**
 * SalonX E2E Test Helpers
 * Common utilities for end-to-end testing with Playwright
 */

import { Page, expect } from "@playwright/test";

export interface SalonTestContext {
  salonId: string;
  salonName: string;
  adminEmail: string;
  staffEmail: string;
}

export const TEST_SALON_CONTEXT: SalonTestContext = {
  salonId: "salon_dev_001",
  salonName: "サロンXデモ店",
  adminEmail: "admin@salonx.dev",
  staffEmail: "staff@salonx.dev",
};

/**
 * Authentication helpers
 */
export async function loginAsAdmin(page: Page): Promise<void> {
  await page.goto("/auth");
  await page.fill('[data-testid="email-input"]', TEST_SALON_CONTEXT.adminEmail);
  await page.fill('[data-testid="password-input"]', "test-password");
  await page.click('[data-testid="login-button"]');
  await expect(page.locator('[data-testid="dashboard"]')).toBeVisible();
}

export async function loginAsStaff(page: Page): Promise<void> {
  await page.goto("/auth");
  await page.fill('[data-testid="email-input"]', TEST_SALON_CONTEXT.staffEmail);
  await page.fill('[data-testid="password-input"]', "test-password");
  await page.click('[data-testid="login-button"]');
  await expect(page.locator('[data-testid="dashboard"]')).toBeVisible();
}

export async function logout(page: Page): Promise<void> {
  await page.click('[data-testid="user-menu"]');
  await page.click('[data-testid="logout-button"]');
  await expect(page.locator('[data-testid="login-form"]')).toBeVisible();
}

/**
 * Navigation helpers
 */
export async function navigateToClients(page: Page): Promise<void> {
  await page.click('[data-testid="nav-clients"]');
  await expect(page.locator('[data-testid="clients-list"]')).toBeVisible();
}

export async function navigateToAppointments(page: Page): Promise<void> {
  await page.click('[data-testid="nav-appointments"]');
  await expect(
    page.locator('[data-testid="appointments-calendar"]'),
  ).toBeVisible();
}

export async function navigateToReports(page: Page): Promise<void> {
  await page.click('[data-testid="nav-reports"]');
  await expect(page.locator('[data-testid="reports-dashboard"]')).toBeVisible();
}

/**
 * Data creation helpers
 */
export async function createTestClient(
  page: Page,
  clientName: string,
): Promise<void> {
  await navigateToClients(page);
  await page.click('[data-testid="add-client-button"]');
  await page.fill('[data-testid="client-name-input"]', clientName);
  await page.fill('[data-testid="client-phone-input"]', "090-1234-5678");
  await page.click('[data-testid="save-client-button"]');
  await expect(page.locator(`text=${clientName} 様`)).toBeVisible();
}

export async function createTestAppointment(
  page: Page,
  clientName: string,
  service: string,
): Promise<void> {
  await navigateToAppointments(page);
  await page.click('[data-testid="add-appointment-button"]');
  await page.fill('[data-testid="client-search"]', clientName);
  await page.click(`[data-testid="client-option-${clientName}"]`);
  await page.fill('[data-testid="service-input"]', service);
  await page.click('[data-testid="save-appointment-button"]');
  await expect(page.locator(`text=${clientName} 様`)).toBeVisible();
}

/**
 * Performance measurement helpers
 */
export async function measurePageLoadTime(
  page: Page,
  url: string,
): Promise<number> {
  const startTime = Date.now();
  await page.goto(url);
  await page.waitForLoadState("networkidle");
  return Date.now() - startTime;
}

export async function measureNetworkRequests(page: Page): Promise<number> {
  let requestCount = 0;
  page.on("request", () => requestCount++);
  return requestCount;
}

/**
 * Cultural compliance helpers
 */
export async function validateJapaneseTerminology(
  page: Page,
): Promise<boolean> {
  const forbiddenTerms = ["customer", "client", "user"];
  const pageContent = await page.textContent("body");

  for (const term of forbiddenTerms) {
    if (pageContent?.toLowerCase().includes(term.toLowerCase())) {
      console.error(`Found forbidden term: ${term}`);
      return false;
    }
  }

  // Check for proper お客様 usage
  const hasProperTerminology = pageContent?.includes("お客様");
  return !!hasProperTerminology;
}

export async function validateJapaneseDateFormat(page: Page): Promise<boolean> {
  const dateElements = page.locator('[data-testid*="date"]');
  const count = await dateElements.count();

  for (let i = 0; i < count; i++) {
    const text = await dateElements.nth(i).textContent();
    if (text && !text.match(/\d{4}年\d{1,2}月\d{1,2}日/)) {
      console.error(`Invalid date format: ${text}`);
      return false;
    }
  }

  return true;
}

/**
 * Accessibility helpers
 */
export async function validateAccessibility(page: Page): Promise<void> {
  // Check for proper ARIA labels
  const buttons = page.locator("button");
  const buttonCount = await buttons.count();

  for (let i = 0; i < buttonCount; i++) {
    const button = buttons.nth(i);
    const ariaLabel = await button.getAttribute("aria-label");
    const textContent = await button.textContent();

    if (!ariaLabel && !textContent?.trim()) {
      throw new Error(`Button without accessible text found at index ${i}`);
    }
  }
}

/**
 * Wait helpers
 */
export async function waitForStableDOM(
  page: Page,
  timeout: number = 5000,
): Promise<void> {
  await page.waitForFunction(
    () => {
      return document.readyState === "complete";
    },
    { timeout },
  );
}

export async function waitForAPIResponse(
  page: Page,
  apiPath: string,
): Promise<void> {
  await page.waitForResponse(
    (response) => response.url().includes(apiPath) && response.status() === 200,
  );
}

export default {
  TEST_SALON_CONTEXT,
  loginAsAdmin,
  loginAsStaff,
  logout,
  navigateToClients,
  navigateToAppointments,
  navigateToReports,
  createTestClient,
  createTestAppointment,
  measurePageLoadTime,
  measureNetworkRequests,
  validateJapaneseTerminology,
  validateJapaneseDateFormat,
  validateAccessibility,
  waitForStableDOM,
  waitForAPIResponse,
};
