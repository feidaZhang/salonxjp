# PRD: EPIC 3 - CRM with Deep LINE Integration (Digital Karute)

**Product:** BeautyHub (ビューティーハブ)
**Document Version:** 2.0 (Updated for React Native)
**Date:** June 17, 2025
**Status:** Approved for Development
**Author:** Chief Product Officer (CPO)

---

## 0. Notes for Implementation
* **Technology Stack:** All UI components must be implemented using **React Native with TypeScript**. Use React Native Elements or NativeBase as the primary component library, with styled-components for custom theming.
* **Styling & Design System:** All UI components must adhere to the styles, colors, typography, and component principles defined in the **"BeautyHub MVP - Foundations v3.0"** document.
* **Language for Development:** All UI text, labels, and messages will be developed in **Japanese first**. Translation and localization into Japanese for user-facing components will be a subsequent step.
* **Modality:** The primary focus is the **iPad (Landscape Orientation)** for in-salon client interaction and data entry by salon staff.

## 1. Epic Overview

This epic defines BeautyHub's Customer Relationship Management (CRM) system, centered around a comprehensive **Digital Karute (Client Chart)**. The system replaces paper-based client records with an efficient, secure, and easily accessible digital solution. It enables salon staff to manage client profiles, record detailed treatment histories with annotatable photos and voice-to-text notes, handle digital consent forms with signature capture, and leverage LINE integration for direct client communication. This system is critical for enabling personalized service, improving client retention, and streamlining salon operations.

---

## 2. Features within this Epic

### Feature 3.1: Client Profile Management & Advanced Search
* **Feature Description & User Goal:** Enable salon staff to efficiently create, search, and manage client profiles with comprehensive search capabilities and duplicate prevention.
* **Modality:** iPad (Primary), Browser (Admin - future list management)
* **Priority:** MVP Must-Have

#### Detailed User Flow (Quick Client Creation):
1. **From Appointment Booking:** Staff taps `+ New Client` in appointment modal.
2. **Quick Add Modal:** Streamlined form with only essential fields:
   - First Name (Kanji) - Required
   - Last Name (Kanji) - Required  
   - First Name (Kana) - Required
   - Last Name (Kana) - Required
   - Phone Number - Required (unique identifier)
3. **Validation:** Real-time phone number duplicate check.
4. **Save:** Creates client and auto-selects in appointment.

#### Detailed User Flow (Full Client Creation):
1. **From Client Section:** Staff navigates to Clients and taps "Add Client".
2. **Full Form:** Complete client details including:
   - All name fields
   - Phone (unique), Email
   - LINE ID (with validation)
   - Gender, Birthday
   - General notes
3. **Save:** Creates comprehensive profile.

#### Advanced Search Capabilities:
- **Search Fields:** Name (Kanji/Kana), Phone, Email, LINE ID
- **Search Logic:** Fuzzy matching for names, exact for identifiers
- **Results:** Real-time filtering as user types

#### Component Specification (`Modal: Quick Add Client` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Layout** | Compact modal for speed | Auto-focus first field |
| **Fields** | | |
| InputField | "First Name (Kanji)" 例: 山田 | Required |
| InputField | "Last Name (Kanji)" 例: 花子 | Required |
| InputField | "First Name (Kana)" 例: ヤマダ | Required |
| InputField | "Last Name (Kana)" 例: ハナコ | Required |
| InputField | "Phone Number" | Required, Format: 000-0000-0000 |
| **Duplicate Check** | Real-time validation | Shows if phone exists |
| **Footer** | | |
| Cancel Button | "Cancel" | |
| Save Button | "Add Client" | Disabled until valid |

#### API Specifications:

##### POST /api/v1/clients
**Request:**
```json
{
  "firstNameKanji": "山田",
  "lastNameKanji": "花子",
  "firstNameKana": "ヤマダ",
  "lastNameKana": "ハナコ",
  "phone": "090-1234-5678",
  "email": "yamada@example.com",
  "lineId": "@yamada_hanako",
  "gender": "female",
  "birthday": "1990-03-15",
  "generalNotes": "Prefers organic products"
}
```

##### GET /api/v1/clients/search
**Request:**
```json
{
  "query": "yamada",
  "searchFields": ["nameKanji", "nameKana", "phone", "email", "lineId"]
}
```

**Response:**
```json
{
  "results": [
    {
      "id": "uuid",
      "displayName": "山田 花子 (ヤマダ ハナコ)",
      "phone": "090-1234-5678",
      "lastVisit": "2025-06-10",
      "totalVisits": 15
    }
  ]
}
```

---

### Feature 3.2: Digital Karute Display with Treatment History
* **Feature Description & User Goal:** Provide comprehensive client information and treatment history in an intuitive, iPad-optimized interface.
* **Modality:** iPad
* **Priority:** MVP Must-Have

#### Layout Structure:
1. **Left Panel (30%):** Client summary, fixed position
2. **Right Panel (70%):** Treatment history, scrollable

#### Component Specification (`Screen: Digital Karute` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Left Panel - Client Summary** | | |
| Client Name | Kanji (large) / Kana (small) | H2/H3 styling |
| Contact Info | Phone, Email, LINE ID | Tappable actions |
| Birthday | If available | Calculate age |
| Last Visit | Date and days ago | Auto-calculated |
| Total Visits | Count | From treatment records |
| **Action Buttons** | | |
| PrimaryButton | "Contact on LINE" | LINE icon, opens app |
| SecondaryButton | "Edit Client Info" | Opens edit modal |
| SecondaryButton | "Digital Forms" | Manage consent forms |
| Notes Section | General client notes | Scrollable if long |
| **Right Panel - Treatment History** | | |
| Header | "Treatment History" | With count |
| PrimaryButton | "+ New Treatment" | Top right |
| Treatment Cards | Reverse chronological | Last 10 load first |
| - Date/Time | Service date | Formatted |
| - Stylist | Who performed | Staff name |
| - Services | List of services | Matches appointment |
| - Notes Preview | First 2 lines | "See more..." |
| - Photo Thumbnails | Up to 3 shown | Remaining count |
| - Tap Action | Opens full record | Modal or expand |

#### Offline Behavior:
- Last 30 days of treatment history cached
- Photos cached at reduced resolution
- New records saved locally with sync indicator

#### Performance Requirements:
- Initial load: <2 seconds for 10 records
- Infinite scroll: Load next 10 in <1 second
- Photo thumbnails: Progressive loading

---

### Feature 3.3: Advanced Treatment Record Creation
* **Feature Description & User Goal:** Enable comprehensive treatment documentation with photos, annotations, voice notes, and service tracking.
* **Modality:** iPad
* **Priority:** MVP Must-Have

#### Key Capabilities:
1. **Photo Management:**
   - Up to 10 photos per record
   - Before/After comparison
   - Annotation tools
   - Client-side compression

2. **Voice-to-Text Notes:**
   - Japanese language support
   - Append with timestamp
   - iOS native recognition

3. **Service Integration:**
   - Auto-populate from appointment
   - Manual override allowed

#### Component Specification (`Modal: New Treatment Record` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Header** | "New Treatment Record" | Close button |
| **Basic Info** | | |
| DatePicker | "Date of Service" | Defaults to today |
| Dropdown | "Stylist" | Current user default |
| ServiceSelect | "Services Performed" | From appointment |
| **Photo Section** | | |
| PhotoCapture | "Before Photos" | Required first |
| - Camera Button | "Take Photo" | iOS camera |
| - Gallery Button | "Choose from Library" | Photo picker |
| - Thumbnails | With delete option | Max 10 total |
| PhotoCapture | "After Photos" | Enabled after before |
| CompareButton | "Compare Before/After" | Side-by-side view |
| **Notes Section** | | |
| TextArea | "Treatment Notes" | Multi-line |
| VoiceButton | "🎤 Add Voice Note" | Japanese recognition |
| Timestamp | Auto-added for voice | "[15:30] Voice note:" |
| **Footer** | | |
| Cancel | "Cancel" | |
| Save | "Save Record" | With validation |

#### Photo Annotation Feature:
```typescript
interface AnnotationTool {
  type: 'pen' | 'circle' | 'arrow' | 'text';
  color: string; // Selectable colors
  strokeWidth: number;
}

interface PhotoAnnotation {
  photoId: string;
  annotations: Array<{
    tool: AnnotationTool;
    points: Coordinate[];
    text?: string;
  }>;
}
```

#### Voice-to-Text Implementation:
```typescript
import Speech from 'react-native-voice';

const startVoiceRecognition = async () => {
  await Speech.start('ja-JP'); // Japanese
  Speech.onSpeechResults = (event) => {
    const timestamp = new Date().toLocaleTimeString('ja-JP');
    const voiceText = event.value[0];
    setNotes(prev => `${prev}\n[${timestamp}] ${voiceText}`);
  };
};
```

---

### Feature 3.4: Digital Consent Forms with Signature
* **Feature Description & User Goal:** Replace paper consent forms with digital versions including signature capture.
* **Modality:** iPad (Client-facing for signature)
* **Priority:** MVP Must-Have

#### General Beauty Treatment Consent Form Template:
```
美容施術同意書 (Beauty Treatment Consent Form)

私は、本日予定されている美容施術について、以下の内容を理解し同意いたします。
(I understand and consent to the beauty treatment scheduled today as follows:)

1. 施術内容とリスク (Treatment Details and Risks)
- 化学薬品を使用する施術には、アレルギー反応の可能性があります
  (Treatments using chemicals may cause allergic reactions)
- 施術結果には個人差があります
  (Results may vary by individual)
- 施術後、一時的な赤み、かゆみ、腫れが生じる場合があります
  (Temporary redness, itching, or swelling may occur)

2. アレルギー・既往歴 (Allergies and Medical History)
- 薬品アレルギーがある場合は必ずお申し出ください
  (Please inform us of any chemical allergies)
- 皮膚疾患、その他の健康上の問題がある場合はお知らせください
  (Please inform us of any skin conditions or health issues)

3. アフターケア (Aftercare)
- 施術後24-48時間は、激しい運動や高温環境を避けてください
  (Avoid intense exercise and high temperatures for 24-48 hours)
- 担当者の指示に従ってケアを行ってください
  (Follow the care instructions provided by your stylist)

4. 同意事項 (Agreement)
- 上記の内容を理解し、自己の責任において施術を受けることに同意します
  (I understand the above and consent to treatment at my own risk)
- 施術前に不安や質問がある場合は、遠慮なくお申し出ください
  (Please feel free to ask any questions or express concerns)

日付 (Date): ____________________
署名 (Signature): _________________
```

#### Digital Form Implementation:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Form Display** | | |
| Header | Form Template Name | Selected template |
| Content | Scrollable text | Static for MVP |
| Pre-filled Data | Client name, date | From system |
| **Signature Section** | | |
| SignatureCanvas | "Please sign here" | Touch/finger input |
| Clear Button | "Clear Signature" | Reset canvas |
| Checkbox | "I have read and agree" | Required |
| **Actions** | | |
| Cancel | Returns to Karute | No save |
| Submit | "Submit & Save" | Generates PDF |

#### Signature Storage:
- Canvas → PNG image → Embed in PDF
- PDF stored in Supabase Storage
- Linked to client profile
- Non-editable after submission

---

### Feature 3.5: LINE Integration for Client Communication
* **Feature Description & User Goal:** Enable direct LINE communication with clients from their Karute.
* **Modality:** iPad
* **Priority:** MVP Must-Have

#### Implementation Details:
1. **LINE ID Validation:**
   - Check format validity
   - Store in client profile

2. **Contact on LINE Action:**
   ```typescript
   const openLINE = (client: Client) => {
     const message = customMessage || 
       `Hello ${client.name}-sama, this is ${staff.name} from ${salon.name}.`;
     const encodedMessage = encodeURIComponent(message);
     const lineUrl = `line://msg/text/${encodedMessage}`;
     Linking.openURL(lineUrl);
   };
   ```

3. **Custom Message Template:**
   - Configurable in Web Admin
   - Placeholders: {client_name}, {staff_name}, {salon_name}

---

## 3. Out of Scope for this Epic (MVP)
* AI-powered treatment recommendations
* Client self-service portal
* Complex form builders (using pre-defined templates only)
* Two-way LINE messaging within app
* Automated marketing campaigns
* Video recordings of treatments
* Integration with external CRM systems
* Facial recognition for clients
* Treatment outcome tracking/analytics

## 4. Technical Considerations & Dependencies

### Frontend (React Native):
* **Libraries Required:**
  - `react-native-camera`: Photo capture
  - `react-native-image-resizer`: Compression
  - `react-native-sketch-canvas`: Photo annotations
  - `react-native-signature-canvas`: Digital signatures
  - `react-native-voice`: Voice-to-text
  - `react-native-pdf`: PDF generation/viewing
  - WatermelonDB: Offline storage

### Backend (NestJS):
* **Endpoints:** Client CRUD, Treatment records, Form management
* **Storage:** Supabase Storage for photos/PDFs
* **Search:** PostgreSQL full-text search

### Performance Targets:
* Client search: <500ms response
* Photo upload: <3 seconds per photo
* Treatment history load: <2 seconds
* Voice recognition: Real-time
* PDF generation: <2 seconds

### Storage Limits:
* Photos: 5MB each (after compression)
* 50MB per treatment record
* 1GB per client total
* Automatic compression above 2MB

### Data Privacy:
* APPI compliance for all client data
* Encrypted storage for sensitive information
* Audit trails for data access
* Secure photo storage with access controls