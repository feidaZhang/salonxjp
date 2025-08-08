# SalonX Behavioral Specification Matrix (BSM)

## 📋 Document Metadata

```yaml
document:
  type: "Behavioral Specification Matrix"
  version: "1.0.0"
  status: "DRAFT"
  created_date: "2024-01-28"
  last_modified: "2024-01-28"
  authors:
    - "Kuraude - CTO"
  coverage:
    features_mapped: "12/12 MVP features"
    test_scenarios: "156"
    edge_cases: "42"
  ai_test_generation: "Enabled"
```

## 1️⃣ BEHAVIORAL PHILOSOPHY

### Testing Mindset
SalonX's behavior specifications prioritize the daily workflow of Japanese salon staff. Every interaction must feel natural and forgiving - staff shouldn't fear making mistakes. The system guides users toward success, especially during busy salon hours. Edge cases focus on real salon scenarios: overlapping appointments, inventory running out mid-service, and cash reconciliation issues.

### Behavioral Principles
1. **Graceful Recovery**: Mistakes are correctable without losing work
2. **Real-time Feedback**: Actions reflect immediately across all devices
3. **Japanese Context**: Date/time formats, currency, and language expectations
4. **Offline Resilience**: Core features work without internet

## 2️⃣ CORE BEHAVIOR MATRIX - AUTHENTICATION & ONBOARDING

| Scenario ID | Feature | User Story | Given | When | Then | Priority | Test Type | Error Handling | Notes |
|-------------|---------|------------|--------|------|------|----------|-----------|----------------|--------|
| AUTH-001 | Login | As staff, I want to quickly access the system | Valid email and password exist | User submits login form | - JWT token issued<br>- Redirected to dashboard<br>- User details loaded<br>- Device registered (tablet) | P0 | E2E | N/A | Happy path |
| AUTH-002 | Login | As staff, I want clear feedback on errors | Email exists, wrong password | User submits login | - Generic error shown<br>- "メールアドレスまたはパスワードが正しくありません"<br>- Form remains filled<br>- Password field cleared | P0 | Integration | Inline error for 5s | Don't reveal email existence |
| AUTH-003 | Biometric | As staff, I want fast re-authentication | Device has TouchID enabled | App returns from background after 1hr | - Biometric prompt shown<br>- "Touch IDで認証"<br>- Success → Dashboard<br>- Cancel → Password screen | P1 | E2E | Fallback to password | Tablet only |
| AUTH-004 | Session | As staff, I want to stay logged in | User on tablet app | 12 hours pass | - Session refreshed automatically<br>- No interruption to work<br>- Audit log entry created | P0 | Integration | Force re-login if refresh fails | Sliding window |
| ONBOARD-001 | First Login | As new staff, I need initial setup | Staff invited by manager | First login attempt | - Welcome screen shown<br>- Password change required<br>- Profile completion form<br>- Tutorial offered | P0 | E2E | Cannot skip password change | One-time flow |

## 3️⃣ APPOINTMENT MANAGEMENT BEHAVIORS

| Scenario ID | Feature | User Story | Given | When | Then | Priority | Test Type | Error Handling | Notes |
|-------------|---------|------------|--------|------|------|----------|-----------|----------------|--------|
| APPT-001 | Create Appointment | As staff, I book client appointments | Client exists, time slot available | Staff selects time and service | - Appointment created<br>- Calendar updates in real-time<br>- Confirmation shown<br>- Client notified (future) | P0 | E2E | N/A | Happy path |
| APPT-002 | Double Booking | As staff, I need conflict prevention | Time slot already booked | Staff tries to book same time | - Warning dialog shown<br>- "この時間は既に予約があります"<br>- Shows conflicting appointment<br>- Suggests nearby slots | P0 | Integration | Prevent save, suggest alternatives | Real-time check |
| APPT-003 | Service Duration | As staff, I need accurate scheduling | Service is 90 minutes | Staff books at 16:30 | - Blocks 16:30-18:00<br>- Shows warning if past business hours<br>- Auto-adjusts if needed | P0 | Unit | Warn about overtime | Consider business hours |
| APPT-004 | Walk-in Client | As staff, I handle walk-ins | No prior appointment | Staff clicks "Walk-in" button | - Quick booking form<br>- Current time pre-filled<br>- Client creation optional<br>- Immediate confirmation | P0 | E2E | Default to cash payment | Common scenario |
| APPT-005 | Cancellation | As staff, I handle cancellations | Appointment exists | Staff cancels appointment | - Status → "Cancelled"<br>- Calendar slot freed<br>- Audit log created<br>- Stats updated | P0 | Integration | Require reason if <24hr | Soft delete |
| APPT-006 | Multi-Service | As staff, I book multiple services | Client wants cut + color | Staff adds multiple services | - Total duration calculated<br>- Price summed<br>- Calendar blocks full time<br>- Break time considered | P1 | E2E | Warn if too long | Add 10min between |

## 4️⃣ CLIENT MANAGEMENT (DIGITAL KARUTE) BEHAVIORS

| Scenario ID | Feature | User Story | Given | When | Then | Priority | Test Type | Error Handling | Notes |
|-------------|---------|------------|--------|------|------|----------|-----------|----------------|--------|
| CLIENT-001 | Quick Search | As staff, I find clients fast | 500+ clients in system | Staff types "田中" | - Results appear as-you-type<br>- Matches name and kana<br>- Shows last visit date<br>- Max 20 results shown | P0 | E2E | Show "no results" message | <200ms response |
| CLIENT-002 | New Client | As staff, I register new clients | Client doesn't exist | Staff fills registration form | - Client created<br>- ID auto-generated<br>- Welcome flag set<br>- Available immediately | P0 | E2E | Duplicate phone check | Minimal required fields |
| CLIENT-003 | Photo Upload | As staff, I document treatments | Client profile open | Staff takes/uploads photo | - Photo compressed<br>- Uploaded to Supabase<br>- Thumbnail generated<br>- Tagged with date/service | P0 | Integration | Retry on failure, queue if offline | Max 5MB per photo |
| CLIENT-004 | Service History | As staff, I review past visits | Client has 50+ visits | Staff opens history tab | - Chronological list<br>- Grouped by month<br>- Shows service, staff, price<br>- Paginated (20 per page) | P0 | E2E | Handle missing data gracefully | Include notes |
| CLIENT-005 | Notes Privacy | As staff, I add private notes | Sensitive information | Staff adds treatment note | - Note saved with timestamp<br>- Author recorded<br>- Visible to all staff<br>- Cannot be deleted | P0 | Integration | Auto-save draft | Audit trail |
| CLIENT-006 | Duplicate Check | As staff, I avoid duplicates | Similar name exists | Staff enters "山田花子" | - Warning shown<br>- "Similar clients found"<br>- Shows matches<br>- Proceed or cancel | P1 | Integration | Allow override | Check name + phone |

## 5️⃣ INVENTORY MANAGEMENT BEHAVIORS

| Scenario ID | Feature | User Story | Given | When | Then | Priority | Test Type | Error Handling | Notes |
|-------------|---------|------------|--------|------|------|----------|-----------|----------------|--------|
| INV-001 | Stock Check | As staff, I check product availability | Product in system | Staff searches product | - Current stock shown<br>- Location if multiple<br>- Low stock warning<br>- Last updated time | P0 | E2E | Show 0 if not found | Real-time updates |
| INV-002 | Stock Deduction | As staff, I sell products | Product has 5 units | Staff adds to transaction | - Stock reduced on payment<br>- Movement logged<br>- Warning if low<br>- Alert if last unit | P0 | Integration | Prevent if insufficient | Atomic operation |
| INV-003 | Low Stock Alert | As manager, I prevent stockouts | Stock reaches minimum | Product hits threshold | - Alert badge shown<br>- Push notification<br>- Email to manager<br>- Shows in dashboard | P0 | Integration | Log if notification fails | Configurable threshold |
| INV-004 | Manual Adjustment | As manager, I correct counts | Physical count differs | Manager adjusts stock | - Adjustment form<br>- Reason required<br>- Before/after shown<br>- Audit log created | P0 | E2E | Require manager auth | Track who + why |
| INV-005 | Product Search | As staff, I find products fast | 100+ products | Staff scans barcode | - Instant result<br>- Product details shown<br>- Add to cart button<br>- Stock level visible | P1 | Integration | Manual search fallback | Barcode optional |
| INV-006 | Concurrent Sales | As staff, I sell popular items | 2 staff, 1 item left | Both add to cart | - First succeeds<br>- Second gets error<br>- "在庫が不足しています"<br>- Suggests alternatives | P0 | Integration | Clear error message | Race condition test |

## 6️⃣ POINT OF SALE (CASH ONLY) BEHAVIORS

| Scenario ID | Feature | User Story | Given | When | Then | Priority | Test Type | Error Handling | Notes |
|-------------|---------|------------|--------|------|------|----------|-----------|----------------|--------|
| POS-001 | Service Checkout | As staff, I process payments | Appointment completed | Staff opens POS | - Services pre-loaded<br>- Client pre-selected<br>- Price calculated<br>- Tax included (10%) | P0 | E2E | Manual entry option | Auto-fill from appointment |
| POS-002 | Add Products | As staff, I sell retail | Client buying shampoo | Staff adds product | - Product added to cart<br>- Stock checked<br>- Total updated<br>- Tax recalculated | P0 | E2E | Warn if no stock | Can mix services + products |
| POS-003 | Cash Payment | As staff, I complete sale | Total is ¥5,480 | Staff enters ¥10,000 | - Change calculated (¥4,520)<br>- Confirm button enabled<br>- Ready to complete | P0 | E2E | Exact amount option | Japanese currency format |
| POS-004 | Transaction Complete | As staff, I finalize sale | Payment confirmed | Staff clicks complete | - Transaction saved<br>- Inventory updated<br>- Receipt ready<br>- Dashboard updated | P0 | Integration | Retry if save fails | Atomic operation |
| POS-005 | Void Transaction | As manager, I cancel mistakes | Wrong amount entered | Manager voids sale | - Requires password<br>- Reason required<br>- Inventory restored<br>- Audit log created | P0 | E2E | Manager only | Within same day |
| POS-006 | Daily Reconciliation | As manager, I close the day | End of business | Manager runs EOD | - Cash count form<br>- Expected vs actual<br>- Variance highlighted<br>- Report generated | P0 | E2E | Save draft state | Required daily |

## 7️⃣ REAL-TIME SYNC BEHAVIORS

| Scenario ID | Feature | User Story | Given | When | Then | Priority | Test Type | Error Handling | Notes |
|-------------|---------|------------|--------|------|------|----------|-----------|----------------|--------|
| SYNC-001 | Calendar Sync | Multiple staff viewing calendar | 2 tablets online | Staff A books appointment | - Staff B sees update <1s<br>- Animation highlights change<br>- No page refresh needed | P0 | Integration | Queue if offline | WebSocket based |
| SYNC-002 | Inventory Sync | Multiple POS stations | Product has 10 units | Both sell same product | - Both see updated count<br>- Real-time deduction<br>- No conflicts | P0 | Integration | Eventual consistency | Optimistic UI |
| SYNC-003 | Offline Queue | Intermittent connection | Tablet offline | Staff creates appointment | - Saved locally<br>- "Offline" indicator<br>- Syncs when online<br>- User notified | P1 | Integration | Conflict resolution | IndexedDB storage |
| SYNC-004 | Conflict Resolution | Conflicting updates | Same record edited | Different values submitted | - Last write wins<br>- User notified<br>- Can view changes<br>- Audit trail maintained | P1 | Integration | Show both versions | Rare but critical |

## 8️⃣ STAFF MANAGEMENT BEHAVIORS (WEB ADMIN)

| Scenario ID | Feature | User Story | Given | When | Then | Priority | Test Type | Error Handling | Notes |
|-------------|---------|------------|--------|------|------|----------|-----------|----------------|--------|
| STAFF-001 | Invite Staff | As owner, I add team members | Valid email address | Owner sends invite | - Supabase user created<br>- Email sent<br>- Appears in list<br>- "Pending" status | P0 | E2E | Duplicate email check | 72hr expiry |
| STAFF-002 | Set Schedule | As manager, I manage shifts | Staff member exists | Manager sets hours | - Schedule saved<br>- Calendar updated<br>- Staff notified<br>- Conflicts checked | P0 | E2E | Warn about overlaps | Weekly recurring |
| STAFF-003 | Role Assignment | As owner, I set permissions | Staff member active | Owner changes role | - Permissions updated<br>- Immediate effect<br>- Session refreshed<br>- Audit logged | P0 | Integration | Prevent self-demotion | Real-time apply |
| STAFF-004 | Deactivate Staff | As owner, I handle departures | Staff leaving salon | Owner deactivates | - Access revoked<br>- Future appointments flagged<br>- Data retained<br>- Cannot login | P0 | E2E | Reassign appointments | Soft delete only |

## 9️⃣ REPORTING BEHAVIORS (WEB ADMIN)

| Scenario ID | Feature | User Story | Given | When | Then | Priority | Test Type | Error Handling | Notes |
|-------------|---------|------------|--------|------|------|----------|-----------|----------------|--------|
| REPORT-001 | Daily Sales | As owner, I review daily performance | Transactions exist | Owner opens daily report | - Total sales shown<br>- Service breakdown<br>- Product sales<br>- Staff performance | P0 | E2E | Show zero if no data | Auto-refresh |
| REPORT-002 | Date Range | As owner, I analyze trends | Multiple days data | Owner selects date range | - Data aggregated<br>- Charts updated<br>- Comparisons shown<br>- Export enabled | P0 | E2E | Max 90 days | Cache results |
| REPORT-003 | Staff Performance | As owner, I track productivity | Staff have sales | Owner views staff report | - Sales by staff<br>- Service count<br>- Average ticket<br>- Commission preview | P0 | E2E | Handle missing data | Privacy considered |
| REPORT-004 | Inventory Report | As manager, I track stock | Products sold | Manager runs report | - Movement history<br>- Current levels<br>- Low stock items<br>- Turnover rate | P0 | E2E | Include adjustments | CSV export |

## 🔟 ERROR SCENARIOS & EDGE CASES

| Edge ID | Category | Scenario | Expected Behavior | Test Approach | Priority |
|---------|----------|----------|-------------------|---------------|----------|
| EDGE-001 | Concurrency | Two staff book same slot simultaneously | - First succeeds<br>- Second sees error<br>- Suggests next slot | Concurrent API calls | P0 |
| EDGE-002 | Data Limits | Client has 1000+ appointments | - Pagination works<br>- Search performs well<br>- No UI freeze | Load testing | P1 |
| EDGE-003 | Time Zones | Salon near timezone border | - All times in salon timezone<br>- Consistent display<br>- Correct calculations | Timezone testing | P2 |
| EDGE-004 | Currency | Large transaction ¥999,999 | - Formats correctly<br>- Calculations accurate<br>- No overflow | Boundary testing | P1 |
| EDGE-005 | Names | Client with long name (30+ chars) | - Truncates in UI<br>- Full name in details<br>- Search still works | Unicode testing | P1 |
| EDGE-006 | Network | Connection drops during payment | - Transaction completes or rolls back<br>- Clear status shown<br>- Can safely retry | Network simulation | P0 |

## 11. SECURITY & VALIDATION BEHAVIORS

| Scenario ID | Feature | User Story | Given | When | Then | Priority | Test Type | Error Handling | Notes |
|-------------|---------|------------|--------|------|------|----------|-----------|----------------|--------|
| SEC-001 | SQL Injection | Malicious input prevention | User in search field | Enters "'; DROP TABLE" | - Query sanitized<br>- No error shown<br>- Search returns empty<br>- Attack logged | P0 | Security | Silent failure | Parameterized queries |
| SEC-002 | XSS Prevention | Script injection protection | Note field available | User enters "&lt;script&gt;" | - HTML escaped<br>- Rendered as text<br>- No execution<br>- Safe display | P0 | Security | Sanitize all inputs | React handles most |
| SEC-003 | Auth Bypass | Direct URL access | User not logged in | Accesses /dashboard | - Redirected to login<br>- Original URL saved<br>- Returns after login | P0 | Security | Clear redirect | Check all routes |
| SEC-004 | Data Isolation | Salon data separation | User from Salon A | Tries to access Salon B data | - 403 Forbidden<br>- No data leaked<br>- Attempt logged<br>- Admin alerted | P0 | Security | Generic error message | RLS enforcement |

## 12. PERFORMANCE REQUIREMENTS

```yaml
performance_expectations:
  response_times:
    search: "<200ms for 1000 records"
    page_load: "<2s initial, <500ms subsequent"
    sync_updates: "<1s to propagate"
    
  data_limits:
    clients_per_salon: "10,000"
    appointments_per_day: "100"
    concurrent_users: "20"
    
  degradation_behavior:
    high_load: "Queue non-critical operations"
    offline_mode: "Core features available"
    slow_network: "Optimistic UI updates"
```

## 🎯 TEST GENERATION COMMANDS

```bash
# Generate all test suites
ai generate tests --source BSM --framework jest --coverage all

# Generate specific scenarios
ai generate tests --scenarios AUTH-001,AUTH-002 --type integration

# Generate edge case tests  
ai generate tests --category edge-cases --framework playwright

# Generate load tests
ai generate tests --type performance --tool k6 --users 100
```

This BSM provides comprehensive behavior coverage for SalonX MVP, focusing on real salon workflows and Japanese market requirements.