/**
 * Dashboard Japanese Text Formatting Utilities
 * Specialized formatting for salon metrics with cultural compliance
 */

import { JAPANESE_TERMS } from "./culturalCompliance";

/**
 * Format revenue with proper Japanese currency and tax inclusion
 */
export function formatDashboardRevenue(amount: number): string {
  // Always include tax for customer-facing revenue displays
  const taxIncludedAmount = Math.floor(amount * 1.1);
  const formattedAmount = new Intl.NumberFormat("ja-JP").format(
    taxIncludedAmount,
  );

  return `¥${formattedAmount} (${JAPANESE_TERMS.taxIncluded})`;
}

/**
 * Format appointment counts with appropriate Japanese counters
 */
export function formatAppointmentCount(count: number): string {
  return `${count}件`; // -ken counter for appointments/cases
}

/**
 * Format customer count with proper respectful terminology
 */
export function formatCustomerCount(
  count: number,
  _context: "new" | "waiting" | "total" = "total",
): string {
  // Context-specific formatting removed as it's not currently used
  return `${count}名`; // -mei counter for people (respectful)
}

/**
 * Format staff count with role-based formatting
 */
export function formatStaffCount(
  activeStaff: number,
  totalStaff: number,
): {
  display: string;
  percentage: number;
  status: "low" | "normal" | "high";
} {
  const percentage = totalStaff > 0 ? (activeStaff / totalStaff) * 100 : 0;

  let status: "low" | "normal" | "high" = "normal";
  if (percentage < 50) status = "low";
  else if (percentage > 80) status = "high";

  return {
    display: `${activeStaff}/${totalStaff}名`,
    percentage: percentage,
    status,
  };
}

/**
 * Format time duration in Japanese
 */
export function formatJapaneseDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}分`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return `${hours}時間`;
  }

  return `${hours}時間${remainingMinutes}分`;
}

/**
 * Format appointment time slots in Japanese
 */
export function formatAppointmentTime(date: Date): {
  time: string;
  period: string;
  dayOfWeek: string;
} {
  const time = date.toLocaleTimeString("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const hour = date.getHours();
  let period = "朝"; // morning
  if (hour >= 12 && hour < 17)
    period = "午後"; // afternoon
  else if (hour >= 17)
    period = "夕方"; // evening
  else if (hour >= 9) period = "午前"; // morning (business hours)

  const dayOfWeek = date.toLocaleDateString("ja-JP", { weekday: "short" });

  return { time, period, dayOfWeek };
}

/**
 * Format service duration with Japanese time units
 */
export function formatServiceDuration(minutes: number): string {
  if (minutes <= 30) {
    return `${minutes}分`;
  } else if (minutes <= 90) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (mins === 0) {
      return `${hours}時間`;
    }
    return `${hours}時間${mins}分`;
  } else {
    // For longer services, show in hours with decimal
    const hours = (minutes / 60).toFixed(1);
    return `約${hours}時間`;
  }
}

/**
 * Format inventory alerts with urgency levels
 */
export function formatInventoryAlert(count: number): {
  message: string;
  urgency: "low" | "medium" | "high";
  color: string;
} {
  let urgency: "low" | "medium" | "high" = "low";
  let message = "";
  let color = "#FF9800"; // Orange default

  if (count === 0) {
    message = "在庫アラートはありません";
    urgency = "low";
    color = "#4CAF50"; // Green
  } else if (count <= 2) {
    message = `${count}件の在庫アラート`;
    urgency = "medium";
    color = "#FF9800"; // Orange
  } else {
    message = `要注意: ${count}件の在庫アラート`;
    urgency = "high";
    color = "#F44336"; // Red
  }

  return { message, urgency, color };
}

/**
 * Format performance metrics with Japanese business terminology
 */
export function formatPerformanceMetric(
  current: number,
  target: number,
  type: "revenue" | "appointments" | "customers",
): {
  display: string;
  achievement: number;
  status: "below" | "on-track" | "exceeded";
  statusText: string;
} {
  const achievement = target > 0 ? (current / target) * 100 : 0;

  let status: "below" | "on-track" | "exceeded" = "on-track";
  let statusText = "目標通り"; // on target

  if (achievement < 80) {
    status = "below";
    statusText = "目標未達";
  } else if (achievement > 120) {
    status = "exceeded";
    statusText = "目標超過";
  }

  let display = "";
  switch (type) {
    case "revenue":
      display = `${formatDashboardRevenue(current)} / ${formatDashboardRevenue(target)}`;
      break;
    case "appointments":
      display = `${formatAppointmentCount(current)} / ${formatAppointmentCount(target)}`;
      break;
    case "customers":
      display = `${formatCustomerCount(current)}名 / ${formatCustomerCount(target)}名`;
      break;
  }

  return { display, achievement, status, statusText };
}

/**
 * Format business hours status
 */
export function formatBusinessHoursStatus(
  openTime: string,
  closeTime: string,
  currentTime: Date = new Date(),
): {
  status: "closed" | "open" | "closing-soon";
  message: string;
  nextAction: string;
} {
  const now = currentTime.getHours() * 60 + currentTime.getMinutes();
  const [openHour, openMin] = openTime.split(":").map(Number);
  const [closeHour, closeMin] = closeTime.split(":").map(Number);

  const openMinutes = openHour * 60 + openMin;
  const closeMinutes = closeHour * 60 + closeMin;
  const closingSoonThreshold = closeMinutes - 30; // 30 minutes before closing

  if (now < openMinutes) {
    const minutesToOpen = openMinutes - now;
    return {
      status: "closed",
      message: "営業時間外",
      nextAction: `開店まで${formatJapaneseDuration(minutesToOpen)}`,
    };
  }

  if (now >= closeMinutes) {
    return {
      status: "closed",
      message: "営業終了",
      nextAction: `明日${openTime}開店`,
    };
  }

  if (now >= closingSoonThreshold) {
    const minutesToClose = closeMinutes - now;
    return {
      status: "closing-soon",
      message: "間もなく営業終了",
      nextAction: `閉店まで${formatJapaneseDuration(minutesToClose)}`,
    };
  }

  return {
    status: "open",
    message: "営業中",
    nextAction: `${closeTime}まで営業`,
  };
}

/**
 * Format daily summary statistics
 */
export function formatDailySummary(data: {
  revenue: number;
  appointments: number;
  newCustomers: number;
  completedServices: number;
}): {
  title: string;
  summary: string;
  highlights: string[];
} {
  const { revenue, appointments, newCustomers, completedServices } = data;

  const title = `${JAPANESE_TERMS.today}の営業概要`;

  const summary = [
    `売上: ${formatDashboardRevenue(revenue)}`,
    `予約: ${formatAppointmentCount(appointments)}`,
    `新規: ${formatCustomerCount(newCustomers, "new")}`,
    `完了: ${completedServices}件`,
  ].join(" | ");

  const highlights: string[] = [];

  if (revenue > 100000) {
    highlights.push("売上目標達成");
  }

  if (newCustomers >= 3) {
    highlights.push("新規顧客獲得好調");
  }

  if (appointments >= 15) {
    highlights.push("予約数順調");
  }

  if (highlights.length === 0) {
    highlights.push("安定した営業状況");
  }

  return { title, summary, highlights };
}

/**
 * Real-time status indicators with Japanese messaging
 */
export const REALTIME_STATUS_MESSAGES = {
  updating: "更新中...",
  syncing: "同期中...",
  connected: "接続済み",
  disconnected: "接続なし",
  error: "申し訳ございません、エラーが発生しました",
  offline: "オフラインモード",
  lastUpdated: (time: Date) => `最終更新: ${time.toLocaleTimeString("ja-JP")}`,
} as const;

/**
 * Dashboard widget titles with consistent Japanese terminology
 */
export const DASHBOARD_WIDGET_TITLES = {
  todayRevenue: "本日の売上",
  appointmentCount: "予約件数",
  newCustomers: `新規${JAPANESE_TERMS.customer}`,
  waitingCustomers: `待機中の${JAPANESE_TERMS.customer}`,
  staffStatus: "スタッフ状況",
  nextAppointment: "次の予約",
  inventoryAlerts: "在庫アラート",
  performanceChart: "売上推移",
  popularServices: "人気サービス",
  dailySummary: "本日の概要",
} as const;
