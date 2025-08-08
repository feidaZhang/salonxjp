# Commission System Test Matrix (BSM Format)
## Behavioral Specification Matrix for Commission Management

---

## Test Categories

- **COMM**: Core commission calculations
- **CONFIG**: Configuration and setup
- **APPROVAL**: Month-end approval workflow
- **REFUND**: Refund and reversal handling
- **ACCESS**: Access control and visibility
- **PERF**: Performance tier calculations
- **EDGE**: Edge cases and error handling

---

## Test Scenarios

### COMM - Core Commission Calculations

| ID | Scenario | Given | When | Then | Priority |
|----|----------|-------|------|------|----------|
| COMM-001 | Basic service commission | Senior stylist (35% rate), ¥5,000 service | Transaction completed | Commission = ¥1,750 recorded | P0 |
| COMM-002 | Discounted service commission | 20% discount on ¥5,000 service (final ¥4,000), 30% commission rate | Transaction with discount | Commission = ¥1,200 (on final price) | P0 |
| COMM-003 | Product commission | ¥3,000 product sale, 10% product rate | Product sold | Commission = ¥300 recorded | P0 |
| COMM-004 | Mixed service and product | ¥5,000 service + ¥2,000 product, different rates | Combined transaction | Service commission + product commission calculated separately | P0 |
| COMM-005 | Zero commission for non-commissioned role | Receptionist processes transaction | Transaction completed | No commission record created | P1 |
| COMM-006 | Commission with 100% discount | Free service provided | Transaction at ¥0 | Commission = ¥0 | P1 |

### CONFIG - Configuration and Setup

| ID | Scenario | Given | When | Then | Priority |
|----|----------|-------|------|------|----------|
| CONFIG-001 | Owner configures base rates | Owner logged into Web Admin | Updates stylist rate to 32% | All future transactions use 32% | P0 |
| CONFIG-002 | Owner sets performance tiers | Default tiers exist | Gold tier threshold changed to ¥750K | Staff achieving ¥750K get gold bonus | P0 |
| CONFIG-003 | Configure discount calculation preference | Default is final price | Changed to original price | Commission calculated on pre-discount amount | P1 |
| CONFIG-004 | Product commission rate change | 10% product commission | Updated to 15% | New transactions use 15% rate | P1 |
| CONFIG-005 | Mid-month rate change | Rate changed on 15th | Transactions before/after 15th | Correct rates applied based on transaction date | P0 |
| CONFIG-006 | Invalid rate configuration | Attempting to set 150% rate | Save configuration | Error: Rate must be 0-100% | P1 |

### APPROVAL - Month-end Approval Workflow

| ID | Scenario | Given | When | Then | Priority |
|----|----------|-------|------|------|----------|
| APPROVAL-001 | Month-end calculation | Month ends with transactions | System runs aggregation | Monthly totals calculated for all staff | P0 |
| APPROVAL-002 | Owner approves commission | Calculated commissions pending | Owner clicks approve | Status changes to 'approved', visible to staff | P0 |
| APPROVAL-003 | Partial approval | 5 staff commissions pending | Owner approves 3 staff only | Only approved staff see final amounts | P1 |
| APPROVAL-004 | Approval with adjustment | ¥100,000 calculated commission | Owner adds ¥5,000 adjustment | Total shows ¥105,000 with adjustment line item | P1 |
| APPROVAL-005 | Rejection and recalculation | Calculation error found | Owner rejects and recalculates | New calculation supersedes previous | P2 |
| APPROVAL-006 | Export after approval | Commissions approved | Export to CSV for payroll | CSV generated with all approved commissions | P0 |

### REFUND - Refund and Reversal Handling

| ID | Scenario | Given | When | Then | Priority |
|----|----------|-------|------|------|----------|
| REFUND-001 | Full refund same day | ¥10,000 transaction with ¥3,000 commission | Full refund processed | -¥3,000 commission entry created | P0 |
| REFUND-002 | Partial refund | ¥10,000 transaction, ¥5,000 refunded | Partial refund | -¥1,500 commission (proportional) | P1 |
| REFUND-003 | Refund after month-end | January transaction | Refunded in February | Negative entry in February calculations | P0 |
| REFUND-004 | Refund after approval | Approved January commission | Refunded in January after approval | Adjustment entry created, requires re-approval | P1 |
| REFUND-005 | Multiple refunds same transaction | Transaction refunded twice (error) | Second refund attempted | System prevents duplicate refund | P2 |
| REFUND-006 | Refund different staff | Original staff A, refund by staff B | Refund processed | Commission reversed from staff A only | P1 |

### ACCESS - Access Control and Visibility

| ID | Scenario | Given | When | Then | Priority |
|----|----------|-------|------|------|----------|
| ACCESS-001 | Staff views own commission | Staff logged into Staff App | Views commission page | Sees only their commission data | P0 |
| ACCESS-002 | Staff attempts to view others | Staff user | Tries to access other staff's data | Access denied, no data shown | P0 |
| ACCESS-003 | Manager views team | Manager in Staff App | Views team commission | Sees all staff in salon | P0 |
| ACCESS-004 | Owner views all | Owner in Web Admin | Views commission report | Sees all staff with full details | P0 |
| ACCESS-005 | Unapproved commission visibility | Commission pending approval | Staff checks Staff App | Shows "Pending Approval" status | P1 |
| ACCESS-006 | Historical data access | 6 months old data | Staff views history | Can view up to 24 months history | P2 |

### PERF - Performance Tier Calculations

| ID | Scenario | Given | When | Then | Priority |
|----|----------|-------|------|------|----------|
| PERF-001 | Bronze tier achieved | ¥350,000 monthly sales | Month-end calculation | Base + 2% bonus applied | P0 |
| PERF-002 | Tier upgrade mid-month | ¥490K on 15th, ¥510K on 20th | Crosses to Silver tier | Bonus calculated on entire month at Silver rate | P0 |
| PERF-003 | Platinum tier bonus | ¥1,200,000 monthly sales | Month-end | Base + 10% bonus applied | P0 |
| PERF-004 | Just below tier threshold | ¥799,999 sales (¥1 below Gold) | Month-end | Silver tier bonus applied (not Gold) | P1 |
| PERF-005 | Refund affects tier | ¥510K sales, ¥15K refunded | Drops below Silver | Recalculated at Bronze tier | P1 |
| PERF-006 | Multiple tier changes | Sales fluctuate across tiers | Month-end | Final tier based on final total | P2 |

### EDGE - Edge Cases and Error Handling

| ID | Scenario | Given | When | Then | Priority |
|----|----------|-------|------|------|----------|
| EDGE-001 | Staff role change mid-month | Junior promoted to Senior on 15th | Transactions before/after | Correct rates per transaction date | P1 |
| EDGE-002 | Staff leaves mid-month | Staff terminated on 20th | Month-end calculation | Commission calculated up to termination date | P1 |
| EDGE-003 | Negative final amount | Refunds exceed sales | Month total is negative | Commission = ¥0 (not negative) | P2 |
| EDGE-004 | Concurrent transactions | 2 transactions at exact same time | Both processed | Both commissions calculated correctly | P1 |
| EDGE-005 | Missing staff assignment | Transaction without staff_id | Checkout attempted | Transaction blocked, staff required | P0 |
| EDGE-006 | Database trigger failure | Calculation trigger errors | Transaction completes | Fallback to batch calculation, alert sent | P1 |

---

## Performance Test Requirements

| Test | Requirement | Target | Method |
|------|-------------|--------|--------|
| Commission calculation speed | Per transaction | < 100ms | Load test with 100 concurrent transactions |
| Monthly aggregation | 10,000 transactions | < 5 seconds | Batch process simulation |
| Real-time update to Staff App | After transaction | < 1 second | WebSocket latency test |
| Concurrent user access | Staff App usage | 100+ users | Load test with 100 simultaneous connections |
| Report generation | Monthly export | < 3 seconds | Generate with 50 staff, 10K transactions |
| Database query performance | Commission history | < 500ms | Query 24 months of data |

---

## Security Test Scenarios

| ID | Test | Expected Result | Priority |
|----|------|-----------------|----------|
| SEC-001 | SQL injection in commission API | Rejected, no data exposed | P0 |
| SEC-002 | JWT token manipulation | Invalid token rejected | P0 |
| SEC-003 | Cross-salon data access | No data leakage between salons | P0 |
| SEC-004 | Bulk export without authorization | Access denied for non-owners | P0 |
| SEC-005 | Commission data encryption | Data encrypted at rest | P1 |
| SEC-006 | Audit log completeness | All changes logged with user/timestamp | P1 |

---

## Data Validation Tests

| Field | Valid Values | Invalid Values | Behavior |
|-------|--------------|----------------|----------|
| Commission rate | 0-100 | -1, 101, null | Reject with error |
| Transaction amount | 0-9999999 | Negative, null | Reject transaction |
| Staff role | junior_stylist, stylist, senior_stylist, manager | Invalid string | No commission calculated |
| Performance tier threshold | Positive integer | Negative, decimal | Configuration rejected |
| Month/Year | Valid date range | Future dates, invalid format | Query returns empty |

---

## Acceptance Criteria

### MVP Launch Requirements
- [ ] All P0 tests passing
- [ ] Commission accuracy 100% (no calculation errors)
- [ ] Performance targets met
- [ ] Security tests passed
- [ ] Owner can configure all rates
- [ ] Staff can view their commission in real-time
- [ ] Month-end approval workflow functional
- [ ] Refunds properly handled
- [ ] Access control enforced

### Success Metrics
- Zero commission calculation errors in first month
- < 1% discrepancy reports from salons
- 95% of transactions processed in < 100ms
- 100% audit trail completeness
- Zero unauthorized data access incidents

---

## Test Data Requirements

### Sample Salon Configuration
```json
{
  "salon_id": "test-salon-001",
  "commission_rules": {
    "junior_stylist_rate": 25,
    "stylist_rate": 30,
    "senior_stylist_rate": 35,
    "manager_rate": 40,
    "product_rate": 10,
    "calculate_on_discounted": true
  },
  "performance_tiers": {
    "bronze": { "threshold": 300000, "bonus": 2 },
    "silver": { "threshold": 500000, "bonus": 5 },
    "gold": { "threshold": 800000, "bonus": 8 },
    "platinum": { "threshold": 1000000, "bonus": 10 }
  }
}
```

### Test Staff Profiles
1. Junior Stylist: ¥250,000 monthly average
2. Stylist: ¥450,000 monthly average  
3. Senior Stylist: ¥750,000 monthly average
4. Manager: ¥950,000 monthly average

### Test Transaction Types
1. Basic service: ¥5,000
2. Premium service: ¥15,000
3. Service + product: ¥8,000 + ¥3,000
4. Discounted service: ¥10,000 → ¥7,000
5. Refund: -¥5,000

---

*This test matrix ensures comprehensive coverage of the commission management system across all applications and scenarios.*