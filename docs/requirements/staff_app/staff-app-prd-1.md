# PRD: EPIC-S1 - Staff Authentication & Onboarding

**Product:** BeautyHub Staff App (ビューティーハブ・スタッフアプリ)  
**Document Version:** 1.0  
**Date:** January 2025  
**Status:** Ready for Development  
**Author:** Chief Product Officer (CPO)

---

## 0. Notes for Implementation
* **Technology Stack:** Next.js 14 with TypeScript, Tailwind CSS, Shadcn/ui components
* **Authentication:** Shared JWT with BeautyHub main system via Supabase Auth
* **Language:** All UI text, labels, and messages in Japanese
* **Platform:** Progressive Web App (PWA) optimized for mobile browsers
* **Security:** Screenshot prevention, watermarking, audit logging required

---

## 1. Epic Overview

This epic covers the secure authentication and onboarding flow for salon staff to access their personal Staff App portal. It includes digital agreement signing, salon owner approval workflow, and comprehensive security measures to protect salon data while empowering staff with transparency.

---

## 2. Features within this Epic

### Feature S1.1: Staff Registration & Invitation
* **Feature Description & User Goal:** Allow salon owners to invite staff members who can then register for their personal Staff App account with proper verification.
* **Modality:** Web Admin (invitation) + Staff Mobile Web (registration)
* **Priority:** MVP Must-Have

#### Detailed User Flow:

##### Owner Invitation Flow (Web Admin):
1. Owner navigates to **Staff Management** in Web Admin
2. Clicks **"Invite to Staff App"** button next to staff member
3. System shows **Invitation Modal**:
   - Pre-filled staff name and email
   - Feature access toggles:
     - ☑️ Commission Tracking
     - ☑️ Client Information
     - ☑️ Schedule Management
     - ☑️ Learning Journal
   - Custom message field (optional)
4. Owner selects allowed features and clicks **"Send Invitation"**
5. System sends invitation email with unique registration link
6. Owner sees confirmation: "招待メールを送信しました"

##### Staff Registration Flow (Mobile Web):
1. Staff receives email: "BeautyHubスタッフアプリへの招待"
2. Clicks unique registration link (valid for 7 days)
3. Opens **Registration Page** (mobile-optimized):
   ```
   ビューティーハブ
   スタッフアプリ登録
   
   [Salon Name]へようこそ！
   ```
4. Enters registration details:
   - Password (with strength meter)
   - Password confirmation
   - Phone number (for 2FA)
5. Reviews **Digital Service Agreement**:
   - Client data confidentiality
   - Non-solicitation clause
   - Appropriate use policy
   - Data access acknowledgments
6. Signs agreement:
   - Checkbox: "利用規約に同意します"
   - Digital signature pad
   - Timestamp recorded
7. Submits registration
8. Receives SMS verification code
9. Enters code to complete registration
10. Redirected to Staff App dashboard

#### API Specifications:

##### POST /api/v1/staff/invite
**Request:**
```json
{
  "staffId": "uuid",
  "enabledFeatures": {
    "commissions": true,
    "clients": true,
    "schedule": true,
    "learning": true
  },
  "customMessage": "スタッフアプリへようこそ！"
}
```

**Response:**
```json
{
  "invitationId": "uuid",
  "expiresAt": "2025-01-25T23:59:59Z",
  "status": "sent"
}
```

---

### Feature S1.2: Secure Login with Device Management
* **Feature Description & User Goal:** Enable staff to securely log into their Staff App from personal devices with proper device tracking and management.
* **Modality:** Staff Mobile Web
* **Priority:** MVP Must-Have

#### Login Screen Design:
```
🅱️ BeautyHub Staff
   スタッフアプリ

📧 メールアドレス
   [________________]

🔒 パスワード
   [________________]

□ このデバイスを記憶する

[ログイン]

パスワードを忘れた方
```

#### Security Features:
1. **Device Fingerprinting**: Track device ID, browser, OS
2. **Session Management**: 
   - 30-day remember me option
   - Force logout on suspicious activity
   - Maximum 3 concurrent devices
3. **Failed Login Protection**:
   - 5 attempts = 15-minute lockout
   - Email notification to owner after 3 failures
4. **2FA Options** (Phase 2):
   - SMS verification
   - Authenticator app

#### Owner Controls (Web Admin):
- View all active staff sessions
- Force logout specific devices
- Temporarily disable staff access
- View login history/attempts

---

### Feature S1.3: Role-Based Access Control
* **Feature Description & User Goal:** Implement granular permission system allowing owners to control what data and features each staff member can access.
* **Modality:** Web Admin + Staff App
* **Priority:** MVP Must-Have

#### Permission Categories:

##### 1. Commission & Financial Data
- **View Own Commissions**: See personal commission calculations
- **View Sales Targets**: See assigned sales goals
- **View Historical Data**: Access past months' data
- **Export Data**: Download commission reports (restricted)

##### 2. Client Information
- **View Client List**: See assigned clients
- **View Client Details**: Access full Karute
- **View Contact Info**: See phone/email (watermarked)
- **Message Clients**: Send LINE messages via salon account

##### 3. Schedule Management
- **View Own Schedule**: See personal bookings
- **Request Changes**: Submit shift change requests
- **View Team Schedule**: See other staff schedules
- **Manage Availability**: Block personal time

##### 4. Learning & Development
- **Track Hours**: Log training time
- **View Feedback**: See client reviews
- **Set Goals**: Create personal targets
- **View Progress**: See skill development

#### Implementation:
```typescript
interface StaffPermissions {
  commissions: {
    viewCurrent: boolean;
    viewHistory: boolean;
    viewTargets: boolean;
    export: boolean;
  };
  clients: {
    viewList: boolean;
    viewDetails: boolean;
    viewContact: boolean;
    messaging: boolean;
  };
  schedule: {
    viewOwn: boolean;
    requestChanges: boolean;
    viewTeam: boolean;
    manageAvailability: boolean;
  };
  learning: {
    trackHours: boolean;
    viewFeedback: boolean;
    setGoals: boolean;
  };
}
```

---

### Feature S1.4: Security & Data Protection
* **Feature Description & User Goal:** Implement comprehensive security measures to protect salon data while providing staff access.
* **Modality:** Staff App (All screens)
* **Priority:** MVP Must-Have

#### Security Measures:

##### 1. Visual Watermarking
- Staff name overlaid on client lists
- Timestamp on sensitive screens
- Semi-transparent, non-removable

##### 2. Screenshot Prevention
```javascript
// Detect screenshot attempts where possible
document.addEventListener('keyup', (e) => {
  if (e.key === 'PrintScreen') {
    alert('スクリーンショットは禁止されています');
    logSecurityEvent('screenshot_attempt');
  }
});

// CSS prevention for mobile
.sensitive-data {
  -webkit-touch-callout: none;
  -webkit-user-select: none;
  user-select: none;
}
```

##### 3. Export Controls
- No bulk export options
- Copy/paste disabled on client data
- Print functionality blocked
- PDF generation with watermarks only

##### 4. Audit Logging
Every action logged with:
- Staff ID
- Timestamp
- Action type
- Data accessed
- Device/IP info

##### 5. Automatic Timeout
- 15 minutes inactivity = logout
- Warning at 13 minutes
- Require re-authentication

#### Audit Dashboard (Web Admin):
```
スタッフアクセスログ

[田中] 2025-01-17 14:32
顧客詳細を閲覧: 山田様

[鈴木] 2025-01-17 14:28  ⚠️
大量データアクセス: 50件の顧客

[フィルター] [エクスポート]
```

---

## 3. Out of Scope for this Epic
* Biometric authentication (Face ID/Touch ID)
* Advanced 2FA with authenticator apps
* SSO integration
* IP whitelisting
* Hardware security keys

---

## 4. Success Metrics
* 90% of invited staff complete registration within 48 hours
* Zero data breach incidents
* <2% of logins require owner intervention
* 95% successful login rate (excluding forgotten passwords)
* <10 seconds average login time

---

## 5. Technical Considerations
* Use HTTP-only secure cookies for sessions
* Implement CSRF protection
* Enable HTTPS everywhere
* Regular security audits
* OWASP compliance for web apps
* React Query for session management
* Zustand for permission state