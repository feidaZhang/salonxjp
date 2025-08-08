/**
 * Authentication Service - CLEAN REBUILD
 *
 * BSM Scenarios Implemented:
 * - AUTH-001: Staff authentication with biometric support
 * - AUTH-002: Session management with automatic timeout
 * - AUTH-003: Multi-tenant security with salon_id isolation
 * - AUTH-004: Offline authentication fallback
 *
 * Security: RLS-based multi-tenant isolation
 * Cultural: Japanese error messages and staff terminology
 */

import {
  SalonOperationsContext,
  StaffMember,
  SessionInfo,
  ApiResponse,
  BusinessError,
} from "../types/CoreTypes";
import { culturalCompliance } from "../utils/culturalCompliance";
import { formatJSTDateTime } from "../utils/jstDateTime";

export interface AuthCredentials {
  staffId: string;
  pinCode?: string;
  biometricData?: string;
  salonId: string;
}

export interface AuthResponse {
  success: boolean;
  context?: SalonOperationsContext;
  sessionToken?: string;
  expiresAt?: Date;
  error?: BusinessError;
}

export class AuthenticationService {
  private readonly SESSION_TIMEOUT_MINUTES = 120; // 2 hours for salon operations
  private readonly MAX_PIN_ATTEMPTS = 3;

  private sessionStore = new Map<string, SessionInfo>();
  private failedAttempts = new Map<string, number>();

  /**
   * BSM AUTH-001: Staff authentication with biometric support
   * Validates staff credentials and creates secure session
   */
  async authenticateStaff(credentials: AuthCredentials): Promise<AuthResponse> {
    try {
      // Validate credentials format
      if (!this.validateCredentials(credentials)) {
        return this.createAuthError(
          "INVALID_CREDENTIALS",
          "申し訳ございません、認証情報が無効です",
        );
      }

      // Check for too many failed attempts
      const attempts = this.failedAttempts.get(credentials.staffId) || 0;
      if (attempts >= this.MAX_PIN_ATTEMPTS) {
        return this.createAuthError(
          "ACCOUNT_LOCKED",
          "申し訳ございません、アカウントがロックされています。管理者にお問い合わせください",
        );
      }

      // In real implementation, this would validate against Supabase
      const staff = await this.validateStaffCredentials(credentials);
      if (!staff) {
        this.recordFailedAttempt(credentials.staffId);
        return this.createAuthError(
          "AUTHENTICATION_FAILED",
          "申し訳ございません、認証に失敗しました",
        );
      }

      // Verify salon access (RLS will handle this automatically in real implementation)
      if (staff.salonId !== credentials.salonId) {
        return this.createAuthError(
          "SALON_ACCESS_DENIED",
          "申し訳ございません、このサロンへのアクセス権限がありません",
        );
      }

      // Create session
      const session = this.createSession(staff);
      const context = this.createOperationsContext(staff, session);

      // Clear failed attempts on successful auth
      this.failedAttempts.delete(credentials.staffId);

      return {
        success: true,
        context,
        sessionToken: session.sessionId,
        expiresAt: new Date(
          Date.now() + this.SESSION_TIMEOUT_MINUTES * 60 * 1000,
        ),
      };
    } catch (error) {
      return this.createAuthError(
        "AUTHENTICATION_ERROR",
        "申し訳ございません、認証処理中にエラーが発生しました",
      );
    }
  }

  /**
   * BSM AUTH-002: Session management with automatic timeout
   * Validates active session and extends if needed
   */
  validateSession(sessionToken: string): ApiResponse<SalonOperationsContext> {
    const session = this.sessionStore.get(sessionToken);

    if (!session) {
      return {
        success: false,
        error: {
          code: "SESSION_NOT_FOUND",
          message: "Session not found",
          userMessage: "申し訳ございません、セッションが見つかりません",
        },
        timestamp: new Date(),
      };
    }

    // Check session timeout
    const now = Date.now();
    const sessionAge = now - session.startTime.getTime();
    const timeoutMs = this.SESSION_TIMEOUT_MINUTES * 60 * 1000;

    if (sessionAge > timeoutMs) {
      this.sessionStore.delete(sessionToken);
      return {
        success: false,
        error: {
          code: "SESSION_EXPIRED",
          message: "Session expired",
          userMessage:
            "申し訳ございません、セッションが期限切れです。再度ログインしてください",
        },
        timestamp: new Date(),
      };
    }

    // Session is valid, return context
    const context = this.createOperationsContextFromSession(session);
    return {
      success: true,
      data: context,
      timestamp: new Date(),
    };
  }

  /**
   * BSM AUTH-003: Multi-tenant security verification
   * Ensures staff can only access their assigned salon data
   */
  verifySalonAccess(sessionToken: string, requestedSalonId: string): boolean {
    const session = this.sessionStore.get(sessionToken);
    if (!session) return false;

    // RLS handles this automatically, but we validate explicitly for security
    return session.staffMember.salonId === requestedSalonId;
  }

  /**
   * BSM AUTH-004: Offline authentication fallback
   * Handles authentication when network is unavailable
   */
  async authenticateOffline(
    credentials: AuthCredentials,
  ): Promise<AuthResponse> {
    // In real implementation, this would use locally cached credentials
    // with encrypted storage for offline scenarios

    try {
      // Check if we have cached staff data
      const cachedStaff = this.getCachedStaffData(credentials.staffId);
      if (!cachedStaff) {
        return this.createAuthError(
          "OFFLINE_NO_CACHE",
          "申し訳ございません、オフラインモードで認証データが見つかりません",
        );
      }

      // Validate PIN against cached hash
      const isValidPin = await this.validateCachedPin(
        credentials.pinCode,
        cachedStaff.pinHash,
      );
      if (!isValidPin) {
        return this.createAuthError(
          "OFFLINE_AUTH_FAILED",
          "申し訳ございません、オフライン認証に失敗しました",
        );
      }

      // Create limited offline session
      const session = this.createOfflineSession(cachedStaff);
      const context = this.createOfflineOperationsContext(cachedStaff, session);

      return {
        success: true,
        context,
        sessionToken: session.sessionId,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour for offline
      };
    } catch (error) {
      return this.createAuthError(
        "OFFLINE_ERROR",
        "申し訳ございません、オフライン認証中にエラーが発生しました",
      );
    }
  }

  /**
   * End user session and cleanup
   */
  async logout(sessionToken: string): Promise<void> {
    this.sessionStore.delete(sessionToken);
  }

  /**
   * Private helper methods
   */
  private validateCredentials(credentials: AuthCredentials): boolean {
    return !!(
      credentials.staffId &&
      credentials.salonId &&
      (credentials.pinCode || credentials.biometricData)
    );
  }

  private async validateStaffCredentials(
    credentials: AuthCredentials,
  ): Promise<StaffMember | null> {
    // Mock implementation - real version would query Supabase with RLS
    // This would automatically filter by salon_id due to RLS policies
    return {
      id: credentials.staffId,
      name: "テストスタッフ",
      role: "staff",
      permissions: [
        { action: "pos_transactions", granted: true },
        { action: "client_management", granted: true },
      ],
      salonId: credentials.salonId,
    };
  }

  private createSession(staff: StaffMember): SessionInfo {
    const sessionId = this.generateSessionId();
    const session: SessionInfo = {
      sessionId,
      startTime: new Date(),
      staffMember: staff,
      deviceId: "tablet-device-id", // Would be actual device ID
      isActive: true,
    };

    this.sessionStore.set(sessionId, session);
    return session;
  }

  private createOperationsContext(
    staff: StaffMember,
    session: SessionInfo,
  ): SalonOperationsContext {
    return {
      salonId: staff.salonId,
      staffId: staff.id,
      currentSession: session,
      culturalCompliance: {
        customerTerm: "お客様",
        currencyFormat: "¥",
        dateFormat: "YYYY年MM月DD日",
        honorificRequired: true,
        taxRate: 0.1,
      },
    };
  }

  private createOperationsContextFromSession(
    session: SessionInfo,
  ): SalonOperationsContext {
    return this.createOperationsContext(session.staffMember, session);
  }

  private recordFailedAttempt(staffId: string): void {
    const current = this.failedAttempts.get(staffId) || 0;
    this.failedAttempts.set(staffId, current + 1);
  }

  private generateSessionId(): string {
    return `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private createAuthError(code: string, userMessage: string): AuthResponse {
    return {
      success: false,
      error: {
        code,
        message: `Authentication Error: ${code}`,
        userMessage,
        context: {
          timestamp: formatJSTDateTime(new Date()),
        },
      },
    };
  }

  // Offline-specific helper methods (simplified for demo)
  private getCachedStaffData(
    staffId: string,
  ): { id: string; pinHash: string; salonId: string } | null {
    // Mock offline cache - real implementation would use secure local storage
    return null;
  }

  private async validateCachedPin(
    pinCode: string | undefined,
    cachedHash: string,
  ): Promise<boolean> {
    // Mock PIN validation - real implementation would use proper hashing
    return false;
  }

  private createOfflineSession(cachedStaff: any): SessionInfo {
    return this.createSession({
      id: cachedStaff.id,
      name: "オフラインユーザー",
      role: "staff",
      permissions: [{ action: "pos_transactions", granted: true }],
      salonId: cachedStaff.salonId,
    });
  }

  private createOfflineOperationsContext(
    cachedStaff: any,
    session: SessionInfo,
  ): SalonOperationsContext {
    return this.createOperationsContext(session.staffMember, session);
  }
}
