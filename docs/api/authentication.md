# SalonX Authentication & Authorization

## 📋 Overview

SalonX uses Supabase Auth for JWT-based authentication with multi-tenant Row Level Security (RLS) for automatic data isolation. This document provides comprehensive authentication patterns for both tablet and web admin applications.

## 🔐 Authentication Architecture

### Multi-Tenant JWT Structure

```typescript
// JWT Payload Structure
interface SalonXJWTPayload {
  // Standard JWT claims
  iss: string; // Issuer (Supabase)
  sub: string; // User ID (UUID)
  aud: string; // Audience
  exp: number; // Expiration
  iat: number; // Issued at

  // Supabase specific claims
  email: string;
  phone?: string;
  role: string; // 'authenticated'

  // SalonX custom claims (in app_metadata)
  salon_id: string; // Multi-tenant isolation key
  user_role: "owner" | "manager" | "staff";
  permissions: string[]; // Fine-grained permissions
}
```

### RLS Policy Integration

```sql
-- Automatic salon_id filtering via RLS
-- No manual filtering needed in application code
CREATE POLICY "Salon data isolation" ON clients
  FOR ALL USING (salon_id = auth.jwt() ->> 'salon_id');

-- Users can only access their salon's data
-- JWT automatically provides salon_id context
```

## 🚀 Initial Authentication Setup

### Environment Configuration

```bash
# .env.local (Next.js Admin)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# .env (React Native Tablet)
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### Supabase Client Initialization

```typescript
// lib/supabase.ts
import { createClient } from "@supabase/supabase-js";
import AsyncStorage from "@react-native-async-storage/async-storage";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Web Admin Client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

// React Native Tablet Client
export const supabaseTablet = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
```

## 👥 User Registration & Onboarding

### Owner Registration (First User)

```typescript
interface OwnerRegistrationData {
  email: string;
  password: string;
  salonName: string;
  familyName: string;
  givenName: string;
  phone: string;
  address: JapaneseAddress;
}

const registerSalonOwner = async (data: OwnerRegistrationData) => {
  // Step 1: Create salon record
  const { data: salon, error: salonError } = await supabase
    .from("salons")
    .insert({
      name: data.salonName,
      address: data.address,
      phone: data.phone,
      status: "active",
    })
    .select()
    .single();

  if (salonError) {
    throw new Error("サロンの登録に失敗しました");
  }

  // Step 2: Create owner user account
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      data: {
        salon_id: salon.id,
        user_role: "owner",
        family_name: data.familyName,
        given_name: data.givenName,
        phone: data.phone,
      },
    },
  });

  if (authError) {
    // Cleanup salon if user creation fails
    await supabase.from("salons").delete().eq("id", salon.id);
    throw new Error("アカウントの作成に失敗しました");
  }

  return { salon, user: authData.user };
};
```

### Staff Member Invitation

```typescript
interface StaffInvitationData {
  email: string;
  familyName: string;
  givenName: string;
  role: "manager" | "staff";
  permissions: string[];
}

const inviteStaffMember = async (invitationData: StaffInvitationData) => {
  // Get current user's salon_id
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("認証が必要です");

  const salonId = user.user_metadata.salon_id;
  if (!salonId) throw new Error("サロンIDが見つかりません");

  // Generate temporary password
  const tempPassword = generateSecurePassword();

  // Create user account
  const { data, error } = await supabase.auth.admin.createUser({
    email: invitationData.email,
    password: tempPassword,
    email_confirm: false,
    user_metadata: {
      salon_id: salonId,
      user_role: invitationData.role,
      family_name: invitationData.familyName,
      given_name: invitationData.givenName,
      must_change_password: true,
      permissions: invitationData.permissions,
    },
  });

  if (error) {
    throw new Error("スタッフの招待に失敗しました");
  }

  // Send invitation email with temporary credentials
  await sendStaffInvitationEmail({
    email: invitationData.email,
    tempPassword,
    salonName: user.user_metadata.salon_name,
    invitedBy: `${user.user_metadata.family_name} ${user.user_metadata.given_name}`,
  });

  return data;
};

const generateSecurePassword = (): string => {
  // Generate 12-character password with mix of characters
  const chars =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*";
  let password = "";
  for (let i = 0; i < 12; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
};
```

## 🔑 Login & Session Management

### Standard Email/Password Login

```typescript
interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

interface LoginResult {
  user: User;
  session: Session;
  salonInfo: {
    id: string;
    name: string;
    role: string;
    permissions: string[];
  };
}

const loginUser = async (
  credentials: LoginCredentials,
): Promise<LoginResult> => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: credentials.email,
    password: credentials.password,
  });

  if (error) {
    // Culturally appropriate error messages
    if (error.message.includes("Invalid login credentials")) {
      throw new Error("メールアドレスまたはパスワードが正しくありません");
    }
    if (error.message.includes("Email not confirmed")) {
      throw new Error("メールアドレスの確認が完了していません");
    }
    throw new Error("ログインに失敗しました");
  }

  if (!data.user) {
    throw new Error("ユーザー情報の取得に失敗しました");
  }

  // Validate salon context
  const salonId = data.user.user_metadata.salon_id;
  if (!salonId) {
    throw new Error("サロン情報が見つかりません");
  }

  // Get salon details
  const { data: salon, error: salonError } = await supabase
    .from("salons")
    .select("id, name, status")
    .eq("id", salonId)
    .single();

  if (salonError || salon.status !== "active") {
    throw new Error("サロンアカウントが無効です");
  }

  return {
    user: data.user,
    session: data.session!,
    salonInfo: {
      id: salon.id,
      name: salon.name,
      role: data.user.user_metadata.user_role,
      permissions: data.user.user_metadata.permissions || [],
    },
  };
};
```

### Biometric Authentication (Tablet)

```typescript
import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";

class BiometricAuth {
  private readonly BIOMETRIC_KEY = "biometric_credentials";
  private readonly SESSION_KEY = "stored_session";

  async isBiometricAvailable(): Promise<boolean> {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    return hasHardware && isEnrolled;
  }

  async enableBiometricAuth(session: Session): Promise<void> {
    const isAvailable = await this.isBiometricAvailable();
    if (!isAvailable) {
      throw new Error("生体認証が利用できません");
    }

    // Store session data securely
    await SecureStore.setItemAsync(
      this.SESSION_KEY,
      JSON.stringify({
        access_token: session.access_token,
        refresh_token: session.refresh_token,
        expires_at: session.expires_at,
        user_id: session.user.id,
      }),
    );

    // Mark biometric auth as enabled
    await SecureStore.setItemAsync(this.BIOMETRIC_KEY, "enabled");
  }

  async authenticateWithBiometric(): Promise<Session | null> {
    const isEnabled = await SecureStore.getItemAsync(this.BIOMETRIC_KEY);
    if (isEnabled !== "enabled") return null;

    // Prompt for biometric authentication
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Touch IDで認証",
      cancelLabel: "キャンセル",
      fallbackLabel: "パスワードを使用",
    });

    if (!result.success) {
      if (result.error === "user_cancel") {
        throw new Error("認証がキャンセルされました");
      }
      throw new Error("生体認証に失敗しました");
    }

    // Retrieve stored session
    const sessionData = await SecureStore.getItemAsync(this.SESSION_KEY);
    if (!sessionData) {
      await this.clearBiometricAuth();
      throw new Error("セッション情報が見つかりません");
    }

    const session = JSON.parse(sessionData);

    // Verify session is still valid
    const { data, error } = await supabase.auth.setSession({
      access_token: session.access_token,
      refresh_token: session.refresh_token,
    });

    if (error || !data.session) {
      await this.clearBiometricAuth();
      throw new Error("セッションの有効期限が切れています");
    }

    return data.session;
  }

  async clearBiometricAuth(): Promise<void> {
    await SecureStore.deleteItemAsync(this.BIOMETRIC_KEY);
    await SecureStore.deleteItemAsync(this.SESSION_KEY);
  }
}
```

### Session Persistence & Auto-Refresh

```typescript
class SessionManager {
  private refreshInterval?: NodeJS.Timeout;
  private readonly REFRESH_MARGIN = 5 * 60 * 1000; // 5 minutes before expiry

  initializeSessionManagement() {
    // Listen for auth state changes
    supabase.auth.onAuthStateChange((event, session) => {
      switch (event) {
        case "SIGNED_IN":
          this.startSessionRefresh(session);
          this.trackUserActivity();
          break;
        case "SIGNED_OUT":
          this.stopSessionRefresh();
          this.clearUserData();
          break;
        case "TOKEN_REFRESHED":
          this.updateStoredSession(session);
          break;
      }
    });
  }

  private startSessionRefresh(session: Session | null) {
    if (!session) return;

    this.stopSessionRefresh();

    const expiresAt = session.expires_at! * 1000;
    const refreshAt = expiresAt - this.REFRESH_MARGIN;
    const timeUntilRefresh = refreshAt - Date.now();

    if (timeUntilRefresh > 0) {
      this.refreshInterval = setTimeout(async () => {
        try {
          await supabase.auth.refreshSession();
        } catch (error) {
          console.error("Session refresh failed:", error);
          // Force re-login
          await supabase.auth.signOut();
        }
      }, timeUntilRefresh);
    }
  }

  private stopSessionRefresh() {
    if (this.refreshInterval) {
      clearTimeout(this.refreshInterval);
      this.refreshInterval = undefined;
    }
  }

  private trackUserActivity() {
    // Track user activity for session extension
    const activities = [
      "mousedown",
      "mousemove",
      "keypress",
      "scroll",
      "touchstart",
    ];

    activities.forEach((activity) => {
      document.addEventListener(activity, this.updateLastActivity, {
        passive: true,
      });
    });
  }

  private updateLastActivity = () => {
    localStorage.setItem("lastActivity", Date.now().toString());
  };

  private updateStoredSession(session: Session | null) {
    if (session) {
      // Update session in secure storage (React Native)
      SecureStore.setItemAsync("current_session", JSON.stringify(session));
    }
  }

  private clearUserData() {
    // Clear sensitive data on logout
    localStorage.removeItem("lastActivity");
    SecureStore.deleteItemAsync("current_session");
    // Clear other cached data as needed
  }
}
```

## 🛡️ Authorization & Permissions

### Role-Based Access Control (RBAC)

```typescript
interface Permission {
  resource: string;
  action: "create" | "read" | "update" | "delete";
  conditions?: Record<string, any>;
}

const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  owner: [
    { resource: "*", action: "create" },
    { resource: "*", action: "read" },
    { resource: "*", action: "update" },
    { resource: "*", action: "delete" },
  ],
  manager: [
    { resource: "appointments", action: "create" },
    { resource: "appointments", action: "read" },
    { resource: "appointments", action: "update" },
    { resource: "appointments", action: "delete" },
    { resource: "clients", action: "create" },
    { resource: "clients", action: "read" },
    { resource: "clients", action: "update" },
    { resource: "services", action: "read" },
    { resource: "staff", action: "read" },
    { resource: "reports", action: "read" },
    { resource: "inventory", action: "read" },
    { resource: "inventory", action: "update" },
  ],
  staff: [
    { resource: "appointments", action: "create" },
    { resource: "appointments", action: "read" },
    {
      resource: "appointments",
      action: "update",
      conditions: { staffId: "own" },
    },
    { resource: "clients", action: "create" },
    { resource: "clients", action: "read" },
    { resource: "clients", action: "update" },
    { resource: "services", action: "read" },
    {
      resource: "transactions",
      action: "create",
      conditions: { staffId: "own" },
    },
  ],
};

class AuthorizationService {
  constructor(private user: User) {}

  hasPermission(resource: string, action: string, context?: any): boolean {
    const userRole = this.user.user_metadata.user_role;
    const permissions = ROLE_PERMISSIONS[userRole] || [];

    return permissions.some((permission) => {
      // Check resource match (wildcard or exact)
      const resourceMatch =
        permission.resource === "*" || permission.resource === resource;

      // Check action match
      const actionMatch = permission.action === action;

      if (!resourceMatch || !actionMatch) return false;

      // Check conditions
      if (permission.conditions && context) {
        return this.checkConditions(permission.conditions, context);
      }

      return true;
    });
  }

  private checkConditions(
    conditions: Record<string, any>,
    context: Record<string, any>,
  ): boolean {
    return Object.entries(conditions).every(([key, value]) => {
      if (value === "own") {
        // Check if user owns the resource
        return context[key] === this.user.id;
      }
      return context[key] === value;
    });
  }

  requirePermission(resource: string, action: string, context?: any) {
    if (!this.hasPermission(resource, action, context)) {
      throw new Error("この操作を行う権限がありません");
    }
  }
}
```

### Protected Route Implementation

```typescript
// React Component for Web Admin
interface ProtectedRouteProps {
  children: React.ReactNode
  requiredPermission: {
    resource: string
    action: string
  }
  fallback?: React.ReactNode
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredPermission,
  fallback
}) => {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="flex justify-center items-center h-screen">読み込み中...</div>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const authService = new AuthorizationService(user)
  const hasPermission = authService.hasPermission(
    requiredPermission.resource,
    requiredPermission.action
  )

  if (!hasPermission) {
    return fallback || (
      <div className="text-center p-8">
        <h2 className="text-xl font-bold text-gray-900">アクセス権限がありません</h2>
        <p className="text-gray-600 mt-2">この機能を使用する権限がありません。</p>
      </div>
    )
  }

  return <>{children}</>
}

// Usage
<ProtectedRoute requiredPermission={{ resource: 'staff', action: 'create' }}>
  <StaffManagementPage />
</ProtectedRoute>
```

### API Route Protection (Next.js)

```typescript
// middleware.ts
import { createMiddlewareClient } from "@supabase/auth-helpers-nextjs";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req, res });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  // Require authentication for all API routes
  if (req.nextUrl.pathname.startsWith("/api/")) {
    if (!session) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    // Add user context to request headers
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set("x-user-id", session.user.id);
    requestHeaders.set("x-salon-id", session.user.user_metadata.salon_id);
    requestHeaders.set("x-user-role", session.user.user_metadata.user_role);

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  return res;
}

export const config = {
  matcher: ["/api/:path*"],
};
```

## 🔄 Password Management

### First Login Password Change

```typescript
const handleFirstLogin = async (email: string, tempPassword: string) => {
  // Step 1: Sign in with temporary password
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password: tempPassword,
  });

  if (error) {
    throw new Error("一時パスワードが正しくありません");
  }

  // Check if password change is required
  if (data.user?.user_metadata.must_change_password) {
    return {
      user: data.user,
      requiresPasswordChange: true,
    };
  }

  return { user: data.user, requiresPasswordChange: false };
};

const updatePassword = async (newPassword: string) => {
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
    data: { must_change_password: false },
  });

  if (error) {
    throw new Error("パスワードの更新に失敗しました");
  }
};
```

### Password Reset Flow

```typescript
const requestPasswordReset = async (email: string) => {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });

  if (error) {
    throw new Error("パスワードリセットメールの送信に失敗しました");
  }
};

const resetPassword = async (accessToken: string, newPassword: string) => {
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    throw new Error("パスワードのリセットに失敗しました");
  }
};
```

## 🔒 Security Best Practices

### Token Security

```typescript
// Secure token handling for React Native
class SecureTokenManager {
  private readonly ACCESS_TOKEN_KEY = "salonx_access_token";
  private readonly REFRESH_TOKEN_KEY = "salonx_refresh_token";

  async storeTokens(session: Session) {
    await Promise.all([
      SecureStore.setItemAsync(this.ACCESS_TOKEN_KEY, session.access_token),
      SecureStore.setItemAsync(this.REFRESH_TOKEN_KEY, session.refresh_token!),
    ]);
  }

  async getAccessToken(): Promise<string | null> {
    return await SecureStore.getItemAsync(this.ACCESS_TOKEN_KEY);
  }

  async clearTokens() {
    await Promise.all([
      SecureStore.deleteItemAsync(this.ACCESS_TOKEN_KEY),
      SecureStore.deleteItemAsync(this.REFRESH_TOKEN_KEY),
    ]);
  }
}
```

### Session Validation

```typescript
const validateSession = async (): Promise<boolean> => {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) return false;

  // Check if token is expired
  if (session.expires_at && session.expires_at * 1000 < Date.now()) {
    try {
      await supabase.auth.refreshSession();
      return true;
    } catch {
      await supabase.auth.signOut();
      return false;
    }
  }

  // Validate salon context
  const salonId = session.user.user_metadata.salon_id;
  if (!salonId) {
    await supabase.auth.signOut();
    return false;
  }

  return true;
};
```

### Audit Logging

```typescript
interface AuthAuditEvent {
  userId: string;
  salonId: string;
  event: "login" | "logout" | "password_change" | "permission_denied";
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

const logAuthEvent = async (event: AuthAuditEvent) => {
  await supabase.from("auth_audit_log").insert({
    user_id: event.userId,
    salon_id: event.salonId,
    event_type: event.event,
    ip_address: event.ipAddress,
    user_agent: event.userAgent,
    metadata: event.metadata,
    created_at: event.timestamp.toISOString(),
  });
};

// Usage in login handler
await logAuthEvent({
  userId: user.id,
  salonId: user.user_metadata.salon_id,
  event: "login",
  ipAddress: req.ip,
  userAgent: req.headers["user-agent"],
  timestamp: new Date(),
});
```

This comprehensive authentication guide provides secure, culturally appropriate patterns for implementing SalonX authentication with proper multi-tenant isolation and Japanese business requirements.
