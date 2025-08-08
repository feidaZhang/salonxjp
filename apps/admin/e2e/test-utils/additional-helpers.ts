/**
 * Additional test helpers to extend base functionality
 */

import { Page, expect } from "@playwright/test";

export const TEST_USERS = {
  owner: {
    email: "owner@salonx.dev",
    password: "test-password",
    role: "owner",
  },
  manager: {
    email: "manager@salonx.dev",
    password: "test-password",
    role: "manager",
  },
  staff: {
    email: "staff@salonx.dev",
    password: "test-password",
    role: "staff",
  },
};

export const PERFORMANCE_TARGETS = {
  pageLoad: 2000,
  apiResponse: 200,
  databaseQuery: 100,
  realTimeSync: 500,
};

export async function loginAsOwner(page: Page): Promise<void> {
  await page.goto("/auth");
  await page.fill('[data-testid="email-input"]', TEST_USERS.owner.email);
  await page.fill('[data-testid="password-input"]', TEST_USERS.owner.password);
  await page.click('[data-testid="login-button"]');
  await expect(page.locator('[data-testid="dashboard"]')).toBeVisible();
}

export async function loginAsManager(page: Page): Promise<void> {
  await page.goto("/auth");
  await page.fill('[data-testid="email-input"]', TEST_USERS.manager.email);
  await page.fill(
    '[data-testid="password-input"]',
    TEST_USERS.manager.password,
  );
  await page.click('[data-testid="login-button"]');
  await expect(page.locator('[data-testid="dashboard"]')).toBeVisible();
}

export function generateJapaneseCustomer() {
  const familyNames = ["田中", "佐藤", "高橋", "山田", "渡辺"];
  const givenNames = ["太郎", "花子", "次郎", "美咲", "健太"];
  const familyName =
    familyNames[Math.floor(Math.random() * familyNames.length)];
  const givenName = givenNames[Math.floor(Math.random() * givenNames.length)];

  return {
    familyName,
    givenName,
    fullName: `${familyName} ${givenName}`,
    displayName: `${familyName} ${givenName} 様`,
    phone: `090-${Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, "0")}-${Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, "0")}`,
    email: `${familyName.toLowerCase()}.${givenName.toLowerCase()}@example.com`,
  };
}

export function generateJapaneseService() {
  const services = [
    { name: "カット", price: 3000, duration: 30 },
    { name: "カラー", price: 5000, duration: 60 },
    { name: "パーマ", price: 7000, duration: 90 },
    { name: "トリートメント", price: 2000, duration: 20 },
    { name: "シャンプー・ブロー", price: 1500, duration: 15 },
  ];

  return services[Math.floor(Math.random() * services.length)];
}

export async function attemptCrossSalonDataAccess(
  page: Page,
): Promise<boolean> {
  try {
    await page.evaluate(() => {
      return fetch("/api/salons/unauthorized-salon-id/clients").then((r) =>
        r.json(),
      );
    });
    return true;
  } catch (error) {
    return false;
  }
}

export async function validateDataIsolation(page: Page): Promise<boolean> {
  const crossSalonAccessPossible = await attemptCrossSalonDataAccess(page);
  return !crossSalonAccessPossible;
}

export async function cleanupTestData(page: Page): Promise<void> {
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
}
