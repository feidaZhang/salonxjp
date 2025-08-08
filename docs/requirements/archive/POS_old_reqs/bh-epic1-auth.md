# PRD: EPIC 1 - User Authentication

**Product:** BeautyHub (ビューティーハブ)
**Document Version:** 2.0 (Updated for React Native & App Store Distribution)
**Date:** June 17, 2025
**Status:** Approved for Development
**Author:** Chief Product Officer (CPO)

---

## 0. Notes for Implementation
* **Technology Stack:** All UI components must be implemented using **React Native with TypeScript**. Use React Native Elements or NativeBase as the primary component library, with styled-components for custom theming.
* **Styling & Design System:** All UI components must adhere to the styles, colors, typography, and component principles defined in the **"BeautyHub MVP - Foundations v3.0"** document. This includes Noto Sans JP font and the specified color palette (Primary: `#FA8C16`).
* **Language for Development:** All UI text, labels, and messages will be developed in **Japanese first**. Translation and localization into English for user-facing components will be a subsequent step.
* **Distribution:** iPad app will be distributed via the **Apple App Store** (not enterprise distribution).
* **Authentication Provider:** Supabase Auth with JWT tokens.

## 1. Epic Overview

This epic covers the authentication functionality for BeautyHub users (salon owners and staff) to securely log into the application on iPad devices. It includes secure login with biometric authentication support, session management, and comprehensive audit logging. The signup and initial salon configuration process occurs separately via the BeautyHub website and Web Admin portal, with credentials delivered via email after subscription.

---

## 2. Features within this Epic

### Feature 1.1: Secure User Login with Biometric Support
* **Feature Description & User Goal:** Allows registered users (salon owner/staff) with provisioned accounts to securely log into their BeautyHub account on the iPad app using password or biometric authentication.
* **Modality:** iPad (React Native app)
* **Priority:** MVP Must-Have

#### Detailed User Flow:

##### Initial Login (Password):
1. User downloads BeautyHub from the App Store and launches the app.
2. The `Screen: Login` is displayed.
3. User enters their **Email Address** (provided during account provisioning).
4. User enters their **Password**.
5. User taps the "Login" button.
6. System authenticates credentials against Supabase Auth.
7. **Success:** If credentials are valid:
   - JWT tokens (access & refresh) are securely stored.
   - Audit log entry is created.
   - If first login, `Modal: Enable Biometric Auth` is displayed.
   - User is navigated to `Screen: Unified Calendar` (EPIC 2).
8. **Failure:** Appropriate error state is shown.

##### Biometric Setup Flow (First Login):
1. After successful password login, `Modal: Enable Biometric Auth` appears.
2. Modal explains benefits: "Sign in quickly with Face ID/Touch ID."
3. User can choose "Enable Face ID/Touch ID" or "Skip for Now".
4. If enabled, system prompts for biometric enrollment via iOS APIs.
5. Biometric credential is linked to the user's account locally.

##### Subsequent Login (Biometric):
1. User launches app.
2. If biometric is enabled, `Screen: Biometric Login` is shown.
3. User taps "Sign in with Face ID/Touch ID".
4. iOS biometric prompt appears.
5. On success, stored refresh token is validated and user is logged in.

##### Offline Login:
1. If device is offline but user has logged in within last 24 hours:
   - Cached credentials allow access.
   - `OfflineIndicator` shows prominently.
   - Features requiring internet are disabled.

#### Screens & Modals Involved:
* `Screen: Login`
* `Screen: Biometric Login` 
* `Modal: Enable Biometric Auth`
* `Component: OfflineIndicator`
* `NotificationToast: Success/Error`

#### Component Specification (`Screen: Login` - iPad):

| Element Type | Content/Label (Japanese First) | Key Attributes/Behavior |
|:-------------|:------------------------------|:------------------------|
| **Layout** | Split screen: Left (40%) branded panel, Right (60%) login form | Optimized for iPad landscape |
| **Visual Design** | Clean, professional login screen similar to modern SaaS apps | BeautyHub branding prominent |
| **Left Panel** | BeautyHub Logo, calming aesthetic image/pattern | Brand colors, professional imagery |
| **Right Panel - Form** | | |
| Header | "Welcome to BeautyHub" | H2 style |
| Subheader | "Sign in to manage your salon" | Text-Secondary color |
| `InputField` | Label: "Email Address", Placeholder: "you@salon.com" | Type: Email, Required, Auto-capitalize: off |
| `InputField` | Label: "Password", Placeholder: "Enter your password" | Type: Password, Show/hide toggle icon |
| `PrimaryButton` | "Sign In" | Full width, Disabled until fields valid |
| `LinkButton` | "Forgot Password?" | Opens device browser to Web Admin |
| **Error States** | | |
| Invalid Credentials | "Invalid email or password. Please try again." | Red alert banner |
| Account Locked | "Too many failed attempts. Try again in 5 minutes." | Red alert banner with countdown |
| Offline Mode | "You are offline. Limited features available." | Yellow warning banner |

#### Component Specification (`Screen: Biometric Login` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Layout** | Centered card with biometric prompt | Simple, focused design |
| Logo | BeautyHub Logo | Centered |
| User Info | "Welcome back, [User Name]" | If available from cache |
| `PrimaryButton` | "Sign in with Face ID" or "Sign in with Touch ID" | Large, prominent, with biometric icon |
| `SecondaryButton` | "Use Password Instead" | Navigates to password login |

#### API Specifications:

##### POST /api/v1/auth/login
**Request:**
```json
{
  "email": "string",
  "password": "string",
  "deviceInfo": {
    "deviceId": "string",
    "deviceName": "string",
    "osVersion": "string",
    "appVersion": "string"
  }
}
```

**Success Response (200):**
```json
{
  "user": {
    "id": "uuid",
    "email": "string",
    "fullName": "string",
    "role": "admin" | "stylist",
    "salonId": "uuid",
    "firstLogin": boolean
  },
  "tokens": {
    "accessToken": "jwt_string",
    "refreshToken": "jwt_string",
    "expiresIn": 3600
  }
}
```

**Error Responses:**
- 401: Invalid credentials
- 423: Account locked (includes `retryAfter` timestamp)
- 500: Server error

##### POST /api/v1/auth/refresh
**Request:**
```json
{
  "refreshToken": "string"
}
```

**Success Response (200):**
```json
{
  "accessToken": "jwt_string",
  "expiresIn": 3600
}
```

#### User Stories:
* "As a salon staff member, I want to quickly log into the iPad app using Face ID so I don't have to type my password every morning."
* "As a salon owner, I want my staff's login attempts to be logged so I can monitor account security."
* "As a stylist working in a salon with poor internet, I want to still access the app when offline if I've recently logged in."

#### Acceptance Criteria:
1. **Given** valid credentials, **when** user logs in, **then** JWT tokens are stored securely and user accesses the app.
2. **Given** biometric is enabled, **when** user authenticates via Face ID/Touch ID, **then** login succeeds without password.
3. **Given** 5 failed login attempts, **when** user tries again, **then** account is locked for 5 minutes.
4. **Given** user is offline but logged in within 24 hours, **when** app launches, **then** cached login allows access with offline indicator.
5. **Given** user logs in on a new device, **when** authentication succeeds, **then** any existing sessions are terminated.

---

### Feature 1.2: Session Management & Token Handling
* **Feature Description & User Goal:** Manage user sessions securely with automatic token refresh, single device enforcement, and proper timeout handling.
* **Modality:** iPad (Background service)
* **Priority:** MVP Must-Have

#### Detailed Functionality:

1. **Token Storage:**
   - Access tokens stored in memory only
   - Refresh tokens stored in iOS Keychain (secure storage)
   - Biometric auth flag stored in UserDefaults

2. **Automatic Token Refresh:**
   - Background timer checks token expiry
   - Refreshes access token when <5 minutes remain
   - Handles refresh failures gracefully

3. **Session Rules:**
   - Sessions valid for 24 hours (with valid refresh token)
   - Single device policy enforced server-side
   - Force logout on app deletion/reinstall

4. **Network State Handling:**
   - Queue token refresh attempts when offline
   - Validate cached session on network restore
   - Clear invalid sessions promptly

#### Key Logic/Algorithm:
```typescript
// Token Refresh Logic
const TOKEN_REFRESH_BUFFER = 5 * 60 * 1000; // 5 minutes

async function maintainSession() {
  const tokenExpiry = await getTokenExpiry();
  const now = Date.now();
  
  if (tokenExpiry - now < TOKEN_REFRESH_BUFFER) {
    try {
      const newTokens = await refreshTokens();
      await updateStoredTokens(newTokens);
    } catch (error) {
      if (error.code === 'NETWORK_ERROR') {
        scheduleRetry();
      } else {
        await logout();
      }
    }
  }
}
```

#### Non-Functional Requirements:
* **Security:** 
  - All tokens transmitted over HTTPS only
  - Refresh tokens never exposed in memory
  - Biometric data never leaves device
* **Performance:**
  - Token refresh completes in <2 seconds
  - No UI blocking during refresh
* **Reliability:**
  - Graceful handling of network failures
  - Proper cleanup on logout

---

### Feature 1.3: Audit Logging
* **Feature Description & User Goal:** Comprehensive logging of all authentication events for security monitoring and compliance.
* **Modality:** Backend service with Web Admin viewing
* **Priority:** MVP Must-Have

#### Logged Events:

1. **Login Events:**
   - Successful login (password/biometric)
   - Failed login attempts
   - Account lockouts
   - Session establishments

2. **Logout Events:**
   - User-initiated logout
   - Session timeout
   - Force logout (new device login)
   - Admin-initiated termination

3. **Captured Data:**
   - User ID & email
   - Timestamp (JST)
   - IP address
   - Device info (ID, model, OS version)
   - App version
   - Authentication method
   - Success/failure status
   - Failure reason (if applicable)
   - Session duration (for logouts)

#### API Specifications:

##### POST /api/v1/auth/audit-log (Internal)
**Request:**
```json
{
  "eventType": "login_success" | "login_failure" | "logout" | "session_timeout",
  "userId": "uuid",
  "email": "string",
  "ipAddress": "string",
  "deviceInfo": {
    "deviceId": "string",
    "model": "string",
    "osVersion": "string",
    "appVersion": "string"
  },
  "authMethod": "password" | "biometric" | "refresh_token",
  "errorCode": "string (optional)",
  "sessionDuration": "number (seconds, for logout events)"
}
```

#### Viewing Audit Logs (Web Admin):
- Accessible under Settings → Security → Audit Logs
- Filterable by user, date range, event type
- Exportable as CSV for compliance

---

### Feature 1.4: Biometric Authentication Settings
* **Feature Description & User Goal:** Allow users to manage their biometric authentication preferences.
* **Modality:** iPad (Settings screen)
* **Priority:** MVP Must-Have (P1)

#### Settings Location:
- Profile → Security Settings → Biometric Authentication

#### Options:
1. Enable/Disable Face ID or Touch ID toggle
2. "Re-authenticate with Password" (to re-enable after disable)
3. Clear biometric data (requires password confirmation)

---

## 3. Out of Scope for this Epic (MVP)
* Social login (Sign in with Apple, Google, LINE)
* Two-Factor Authentication (2FA/MFA) 
* Magic link login
* Password reset on iPad (Web Admin only)
* Remember Me functionality
* Multiple concurrent sessions per user
* Complex password policies (expiration, history)
* Account recovery without admin intervention
* Customizable session timeout periods
* IP-based access restrictions

## 4. Technical Considerations & Dependencies

### Frontend (React Native):
* **Libraries Required:**
  - `react-native-keychain`: Secure storage for tokens
  - `react-native-touch-id` or `react-native-biometrics`: Biometric auth
  - `@react-native-async-storage/async-storage`: Non-sensitive data
  - `react-native-device-info`: Device information
  - `NetInfo`: Network state monitoring

### Backend (NestJS):
* **Supabase Auth Integration:**
  - JWT validation middleware
  - Token generation/refresh endpoints
  - Session management logic
  
### Database Schema:
* **audit_logs** table for authentication events
* **active_sessions** table for single-device enforcement
* User metadata in Supabase Auth

### Security Considerations:
* Rate limiting on login endpoint (5 attempts per 5 minutes)
* JWT secret rotation strategy
* Secure token transmission (HTTPS only)
* Device fingerprinting for anomaly detection

### Performance Targets:
* Login response time: <2 seconds
* Token refresh: <1 second
* Biometric authentication: <500ms
* Audit log write: Asynchronous, non-blocking
