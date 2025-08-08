# SalonX API Integration Guide

## 📋 Overview

This guide provides comprehensive integration examples for the SalonX API, focusing on multi-tenant architecture, Japanese cultural compliance, and real-time synchronization patterns.

## 🔐 Authentication Setup

### JWT Token Management

```typescript
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

// Login and get JWT token
const {
  data: { session },
  error,
} = await supabase.auth.signInWithPassword({
  email: "staff@salon.example.com",
  password: "secure_password",
});

if (session) {
  // Token automatically includes salon_id for RLS filtering
  const token = session.access_token;

  // Use token for API calls
  const response = await fetch("/rest/v1/clients", {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    },
  });
}
```

### Multi-Tenant Token Verification

```typescript
// Verify token contains salon_id
import jwt from "jsonwebtoken";

const verifyTokenSalonAccess = (token: string) => {
  const decoded = jwt.decode(token) as any;

  if (!decoded.salon_id) {
    throw new Error("Invalid token: salon_id missing");
  }

  return decoded.salon_id;
};
```

## 🏗️ Multi-Tenant Architecture Patterns

### Automatic RLS Filtering

All API calls are automatically filtered by `salon_id` using Row Level Security. No manual filtering required:

```typescript
// ✅ CORRECT: RLS handles salon isolation automatically
const clients = await supabase.from("clients").select("*");

// ❌ INCORRECT: Manual salon_id filtering not needed
const clients = await supabase
  .from("clients")
  .select("*")
  .eq("salon_id", currentUser.salon_id); // This is redundant
```

### Cross-Tenant Data Prevention

```typescript
// RLS prevents cross-tenant access even with direct IDs
const clientFromOtherSalon = await supabase
  .from("clients")
  .select("*")
  .eq("id", "some-client-id-from-different-salon");

// Returns empty result, not unauthorized error
// This prevents information disclosure
```

## 👥 Client Management Integration

### Creating New Clients with Japanese Validation

```typescript
interface JapaneseClient {
  familyName: string; // 姓
  givenName: string; // 名
  email: string;
  phone: string; // Format: XXX-XXXX-XXXX
  address?: JapaneseAddress;
  dateOfBirth?: string;
  notes?: string;
}

const createClient = async (clientData: JapaneseClient) => {
  // Validate Japanese phone format
  const phoneRegex = /^\d{2,4}-\d{2,4}-\d{4}$/;
  if (!phoneRegex.test(clientData.phone)) {
    throw new Error("電話番号の形式が正しくありません");
  }

  const { data, error } = await supabase
    .from("clients")
    .insert({
      family_name: clientData.familyName,
      given_name: clientData.givenName,
      email: clientData.email,
      phone: clientData.phone,
      address: clientData.address,
      date_of_birth: clientData.dateOfBirth,
      notes: clientData.notes,
    })
    .select()
    .single();

  if (error) {
    // Handle culturally appropriate error messages
    if (error.code === "23505") {
      // Unique constraint violation
      throw new Error("このお客様は既に登録されています");
    }
    throw new Error("申し訳ございません、お客様の登録に失敗しました");
  }

  return data;
};
```

### Client Search with Japanese Text

```typescript
const searchClients = async (searchTerm: string) => {
  const { data, error } = await supabase
    .from("clients")
    .select(
      `
      id,
      family_name,
      given_name,
      email,
      phone,
      created_at
    `,
    )
    .or(
      `
      family_name.ilike.%${searchTerm}%,
      given_name.ilike.%${searchTerm}%,
      email.ilike.%${searchTerm}%,
      phone.ilike.%${searchTerm}%
    `,
    )
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    throw new Error("お客様の検索に失敗しました");
  }

  // Format for Japanese display
  return data.map((client) => ({
    ...client,
    fullName: `${client.family_name} ${client.given_name} 様`,
    formattedPhone: client.phone,
    displayText: `${client.family_name} ${client.given_name} 様 (${client.phone})`,
  }));
};
```

## 📅 Appointment Management Integration

### Creating Appointments with Conflict Detection

```typescript
interface AppointmentRequest {
  clientId: string;
  staffId: string;
  serviceId: string;
  startTime: Date;
  notes?: string;
}

const createAppointment = async (appointment: AppointmentRequest) => {
  // Convert to JST for database storage
  const jstStartTime = new Date(
    appointment.startTime.toLocaleString("en-US", {
      timeZone: "Asia/Tokyo",
    }),
  );

  try {
    const { data, error } = await supabase.rpc(
      "create_appointment_with_validation",
      {
        p_client_id: appointment.clientId,
        p_staff_id: appointment.staffId,
        p_service_id: appointment.serviceId,
        p_start_time: jstStartTime.toISOString(),
        p_notes: appointment.notes,
      },
    );

    if (error) {
      if (error.code === "APPOINTMENT_CONFLICT") {
        throw new AppointmentConflictError(error.details);
      }
      throw new Error("予約の作成に失敗しました");
    }

    return data;
  } catch (error) {
    if (error instanceof AppointmentConflictError) {
      throw error;
    }
    throw new Error("申し訳ございません、予約処理でエラーが発生しました");
  }
};

class AppointmentConflictError extends Error {
  constructor(public conflictDetails: any) {
    super("この時間は既に予約があります");
    this.name = "AppointmentConflictError";
  }
}
```

### Daily Schedule Retrieval

```typescript
const getDailySchedule = async (date: Date, staffId?: string) => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  let query = supabase
    .from("appointments")
    .select(
      `
      id,
      start_time,
      end_time,
      status,
      notes,
      client:clients(family_name, given_name, phone),
      staff:staff(family_name, given_name),
      service:services(name, duration, price)
    `,
    )
    .gte("start_time", startOfDay.toISOString())
    .lte("start_time", endOfDay.toISOString())
    .order("start_time", { ascending: true });

  if (staffId) {
    query = query.eq("staff_id", staffId);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error("スケジュールの取得に失敗しました");
  }

  // Format for Japanese display
  return data.map((appointment) => ({
    ...appointment,
    clientName: `${appointment.client.family_name} ${appointment.client.given_name} 様`,
    staffName: `${appointment.staff.family_name} ${appointment.staff.given_name}`,
    timeSlot: formatJapaneseTime(appointment.start_time, appointment.end_time),
    formattedPrice: `¥${appointment.service.price.toLocaleString("ja-JP")}`,
  }));
};

const formatJapaneseTime = (start: string, end: string) => {
  const startTime = new Date(start).toLocaleTimeString("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Tokyo",
  });
  const endTime = new Date(end).toLocaleTimeString("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Tokyo",
  });
  return `${startTime} - ${endTime}`;
};
```

## 💳 POS Transaction Integration

### Processing Payments with Tax Calculation

```typescript
interface TransactionData {
  appointmentId: string;
  services: Array<{ id: string; quantity: number }>;
  products: Array<{ id: string; quantity: number }>;
  paymentMethod: "cash" | "card" | "other";
  receivedAmount?: number; // For cash transactions
}

const processTransaction = async (transaction: TransactionData) => {
  // Calculate totals with 10% consumption tax
  const { subtotal, taxAmount, total } = await calculateTransactionTotal(
    transaction.services,
    transaction.products,
  );

  const transactionData = {
    appointment_id: transaction.appointmentId,
    subtotal_amount: subtotal,
    tax_amount: taxAmount,
    total_amount: total,
    payment_method: transaction.paymentMethod,
    received_amount: transaction.receivedAmount,
    status: "completed",
  };

  const { data, error } = await supabase
    .from("transactions")
    .insert(transactionData)
    .select(
      `
      *,
      appointment:appointments(
        client:clients(family_name, given_name)
      )
    `,
    )
    .single();

  if (error) {
    throw new Error("決済処理に失敗しました");
  }

  // Calculate change for cash payments
  const changeAmount =
    transaction.paymentMethod === "cash" && transaction.receivedAmount
      ? transaction.receivedAmount - total
      : 0;

  return {
    ...data,
    changeAmount,
    receiptData: formatJapaneseReceipt(data),
  };
};

const calculateTransactionTotal = async (services: any[], products: any[]) => {
  // Get service prices
  const { data: serviceData } = await supabase
    .from("services")
    .select("id, price")
    .in(
      "id",
      services.map((s) => s.id),
    );

  // Get product prices
  const { data: productData } = await supabase
    .from("products")
    .select("id, price")
    .in(
      "id",
      products.map((p) => p.id),
    );

  const serviceTotal = services.reduce((sum, service) => {
    const servicePrice =
      serviceData?.find((s) => s.id === service.id)?.price || 0;
    return sum + servicePrice * service.quantity;
  }, 0);

  const productTotal = products.reduce((sum, product) => {
    const productPrice =
      productData?.find((p) => p.id === product.id)?.price || 0;
    return sum + productPrice * product.quantity;
  }, 0);

  const subtotal = serviceTotal + productTotal;
  const taxAmount = Math.round(subtotal * 0.1); // 10% consumption tax
  const total = subtotal + taxAmount;

  return { subtotal, taxAmount, total };
};
```

### Receipt Generation

```typescript
const formatJapaneseReceipt = (transaction: any) => {
  const receiptDate = new Date().toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Tokyo",
  });

  const receiptTime = new Date().toLocaleTimeString("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Tokyo",
  });

  return {
    receiptNumber: transaction.receipt_number,
    date: `${receiptDate} ${receiptTime}`,
    clientName: `${transaction.appointment.client.family_name} ${transaction.appointment.client.given_name} 様`,
    subtotal: `¥${transaction.subtotal_amount.toLocaleString("ja-JP")}`,
    tax: `¥${transaction.tax_amount.toLocaleString("ja-JP")}`,
    total: `¥${transaction.total_amount.toLocaleString("ja-JP")}`,
    paymentMethod: getJapanesePaymentMethod(transaction.payment_method),
    thankYouMessage:
      "ありがとうございました。またのご来店をお待ちしております。",
  };
};

const getJapanesePaymentMethod = (method: string): string => {
  const methods = {
    cash: "現金",
    card: "クレジットカード",
    other: "その他",
  };
  return methods[method] || "その他";
};
```

## 📊 Inventory Management Integration

### Stock Level Monitoring

```typescript
const getInventoryStatus = async () => {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error) {
    throw new Error("在庫情報の取得に失敗しました");
  }

  // Categorize by stock status
  const inventory = {
    lowStock: data.filter(
      (product) =>
        product.stock_quantity <= product.low_stock_threshold &&
        product.stock_quantity > 0,
    ),
    outOfStock: data.filter((product) => product.stock_quantity === 0),
    inStock: data.filter(
      (product) => product.stock_quantity > product.low_stock_threshold,
    ),
    allProducts: data,
  };

  return {
    ...inventory,
    alerts: {
      hasLowStock: inventory.lowStock.length > 0,
      hasOutOfStock: inventory.outOfStock.length > 0,
      lowStockCount: inventory.lowStock.length,
      outOfStockCount: inventory.outOfStock.length,
    },
  };
};
```

### Stock Movement Tracking

```typescript
interface StockMovement {
  productId: string;
  movementType: "purchase" | "sale" | "adjustment" | "return" | "damage";
  quantity: number;
  reason: string;
  reference?: string; // PO number, sale ID, etc.
}

const recordStockMovement = async (movement: StockMovement) => {
  const { data, error } = await supabase.rpc("record_stock_movement", {
    p_product_id: movement.productId,
    p_movement_type: movement.movementType,
    p_quantity: movement.quantity,
    p_reason: movement.reason,
    p_reference: movement.reference,
  });

  if (error) {
    if (error.code === "INSUFFICIENT_STOCK") {
      throw new Error("在庫が不足しています");
    }
    throw new Error("在庫移動の記録に失敗しました");
  }

  return data;
};
```

## 🔄 Real-time Synchronization

### Setting up Real-time Subscriptions

```typescript
const setupRealtimeSync = (salonId: string) => {
  // Appointments real-time sync
  const appointmentChannel = supabase
    .channel(`appointments:${salonId}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "appointments",
      },
      (payload) => {
        handleAppointmentUpdate(payload);
      },
    )
    .subscribe();

  // Inventory real-time sync
  const inventoryChannel = supabase
    .channel(`inventory:${salonId}`)
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "products",
        filter: `stock_quantity=lte.${LOW_STOCK_THRESHOLD}`,
      },
      (payload) => {
        handleLowStockAlert(payload);
      },
    )
    .subscribe();

  // Transaction real-time sync
  const transactionChannel = supabase
    .channel(`transactions:${salonId}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "transactions",
      },
      (payload) => {
        handleNewTransaction(payload);
      },
    )
    .subscribe();

  return {
    appointmentChannel,
    inventoryChannel,
    transactionChannel,
    cleanup: () => {
      appointmentChannel.unsubscribe();
      inventoryChannel.unsubscribe();
      transactionChannel.unsubscribe();
    },
  };
};

const handleAppointmentUpdate = (payload: any) => {
  const { eventType, new: newRecord, old: oldRecord } = payload;

  switch (eventType) {
    case "INSERT":
      showNotification(
        `新しい予約が追加されました: ${formatAppointmentNotification(newRecord)}`,
      );
      break;
    case "UPDATE":
      if (newRecord.status !== oldRecord.status) {
        showNotification(
          `予約ステータスが更新されました: ${getStatusInJapanese(newRecord.status)}`,
        );
      }
      break;
    case "DELETE":
      showNotification("予約がキャンセルされました");
      break;
  }
};

const getStatusInJapanese = (status: string): string => {
  const statusMap = {
    confirmed: "確認済み",
    completed: "完了",
    cancelled: "キャンセル",
    no_show: "無断キャンセル",
  };
  return statusMap[status] || status;
};
```

## 📈 Reports and Analytics Integration

### Daily Reports

```typescript
const generateDailyReport = async (date: Date) => {
  const { data, error } = await supabase.rpc("get_daily_report", {
    report_date: date.toISOString().split("T")[0],
  });

  if (error) {
    throw new Error("日報の生成に失敗しました");
  }

  // Format for Japanese display
  return {
    date: date.toLocaleDateString("ja-JP", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      weekday: "long",
    }),
    totalRevenue: `¥${data.total_revenue.toLocaleString("ja-JP")}`,
    appointmentCount: `${data.appointment_count}件`,
    clientCount: `${data.client_count}名`,
    averageServiceValue: `¥${Math.round(data.average_service_value).toLocaleString("ja-JP")}`,
    topServices: data.top_services.map((service) => ({
      name: service.name,
      count: `${service.count}件`,
      revenue: `¥${service.revenue.toLocaleString("ja-JP")}`,
    })),
  };
};
```

## 🚨 Error Handling and Cultural Messages

### Culturally Appropriate Error Messages

```typescript
const API_ERROR_MESSAGES = {
  // Authentication errors
  INVALID_CREDENTIALS: "メールアドレスまたはパスワードが正しくありません",
  SESSION_EXPIRED:
    "申し訳ございません、セッションの有効期限が切れています。再度ログインしてください",
  UNAUTHORIZED: "この操作を行う権限がありません",

  // Validation errors
  INVALID_PHONE: "電話番号の形式が正しくありません（例：090-1234-5678）",
  INVALID_EMAIL: "メールアドレスの形式が正しくありません",
  REQUIRED_FIELD: "この項目は必須です",

  // Business logic errors
  APPOINTMENT_CONFLICT:
    "この時間は既に予約があります。他の時間をお選びください",
  INSUFFICIENT_STOCK: "在庫が不足しているため、この操作を完了できません",
  CLIENT_NOT_FOUND: "お客様の情報が見つかりません",

  // System errors
  NETWORK_ERROR:
    "申し訳ございません、通信エラーが発生しました。しばらくしてから再度お試しください",
  SERVER_ERROR:
    "申し訳ございません、システムエラーが発生しました。管理者にお問い合わせください",
  UNKNOWN_ERROR: "申し訳ございません、予期しないエラーが発生しました",
};

const handleApiError = (error: any): string => {
  if (error.code && API_ERROR_MESSAGES[error.code]) {
    return API_ERROR_MESSAGES[error.code];
  }

  // Default polite error message
  return API_ERROR_MESSAGES.UNKNOWN_ERROR;
};
```

## 🔒 Security Best Practices

### Token Security

```typescript
// Secure token storage (React Native)
import * as SecureStore from "expo-secure-store";

const storeToken = async (token: string) => {
  await SecureStore.setItemAsync("auth_token", token);
};

const getStoredToken = async (): Promise<string | null> => {
  return await SecureStore.getItemAsync("auth_token");
};

const clearStoredToken = async () => {
  await SecureStore.deleteItemAsync("auth_token");
};
```

### API Request Security

```typescript
const secureApiCall = async (endpoint: string, options: RequestInit = {}) => {
  const token = await getStoredToken();

  if (!token) {
    throw new Error(API_ERROR_MESSAGES.SESSION_EXPIRED);
  }

  const response = await fetch(`${SUPABASE_URL}/rest/v1${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: SUPABASE_ANON_KEY,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (response.status === 401) {
    await clearStoredToken();
    throw new Error(API_ERROR_MESSAGES.SESSION_EXPIRED);
  }

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(handleApiError(errorData));
  }

  return response.json();
};
```

## 📱 Offline Support Patterns

### Offline Queue Management

```typescript
import AsyncStorage from "@react-native-async-storage/async-storage";

interface OfflineAction {
  id: string;
  type: string;
  data: any;
  timestamp: number;
  retryCount: number;
}

class OfflineQueue {
  private queueKey = "offline_queue";
  private maxRetries = 3;

  async addAction(type: string, data: any) {
    const action: OfflineAction = {
      id: Date.now().toString(),
      type,
      data,
      timestamp: Date.now(),
      retryCount: 0,
    };

    const queue = await this.getQueue();
    queue.push(action);
    await AsyncStorage.setItem(this.queueKey, JSON.stringify(queue));
  }

  async processQueue() {
    const queue = await this.getQueue();
    const processedActions: string[] = [];

    for (const action of queue) {
      try {
        await this.executeAction(action);
        processedActions.push(action.id);
      } catch (error) {
        action.retryCount++;
        if (action.retryCount >= this.maxRetries) {
          console.error(
            `Action ${action.id} failed after ${this.maxRetries} retries`,
          );
          processedActions.push(action.id); // Remove from queue
        }
      }
    }

    // Remove processed actions
    const remainingQueue = queue.filter(
      (action) => !processedActions.includes(action.id),
    );
    await AsyncStorage.setItem(this.queueKey, JSON.stringify(remainingQueue));
  }

  private async getQueue(): Promise<OfflineAction[]> {
    const queueData = await AsyncStorage.getItem(this.queueKey);
    return queueData ? JSON.parse(queueData) : [];
  }

  private async executeAction(action: OfflineAction) {
    switch (action.type) {
      case "CREATE_CLIENT":
        return await createClient(action.data);
      case "UPDATE_APPOINTMENT":
        return await updateAppointment(action.data.id, action.data.updates);
      case "RECORD_TRANSACTION":
        return await processTransaction(action.data);
      default:
        throw new Error(`Unknown action type: ${action.type}`);
    }
  }
}
```

This comprehensive integration guide provides real-world examples for implementing SalonX API features with proper multi-tenant isolation, Japanese cultural compliance, and robust error handling patterns.
