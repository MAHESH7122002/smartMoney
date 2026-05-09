# Smart Money Assistant - Testing Checklist

Print this checklist and check off items as you test.

---

## 📱 Mobile App Testing

### Pre-Testing Setup
- [ ] Android device/emulator ready (API 30+)
- [ ] USB debugging enabled (physical device)
- [ ] Have bank SMS messages in inbox (at least 10)
- [ ] Node.js 20+ installed
- [ ] Dependencies installed (`npm install`)

---

## Part 1: SMS Reader Native Module

### 1.1 Permission Handling
- [ ] App requests SMS permission during onboarding
- [ ] Android system dialog appears
- [ ] Permission can be granted
- [ ] Permission can be denied
- [ ] App handles denial gracefully
- [ ] Can check permission status
- [ ] Can re-request permission if denied

### 1.2 SMS Reading
- [ ] Can read SMS inbox
- [ ] Returns array of messages
- [ ] Each message has: sender, body, timestamp
- [ ] Only returns bank SMS (filtered by sender ID)
- [ ] Can read 50+ messages
- [ ] Performance: <500ms for 50 messages
- [ ] No crashes or errors

### 1.3 Real-time Listener (Optional)
- [ ] Can start SMS listener
- [ ] Receives new SMS in real-time
- [ ] Can stop SMS listener
- [ ] No memory leaks

**Notes:**
```
_______________________________________________________
_______________________________________________________
_______________________________________________________
```

---

## Part 2: SMS Regex Parser

### 2.1 Package Tests
- [ ] Navigate to `packages/sms-regex`
- [ ] Run `npm test`
- [ ] All 22 tests pass
- [ ] Parse rate: 100% (50/50 messages)
- [ ] No errors or warnings

### 2.2 Bank-Specific Parsing
- [ ] HDFC Bank messages parse correctly
- [ ] SBI messages parse correctly
- [ ] ICICI Bank messages parse correctly
- [ ] Axis Bank messages parse correctly
- [ ] Kotak Bank messages parse correctly

### 2.3 Field Extraction
- [ ] Amount extracted correctly (in paise)
- [ ] Transaction type identified (DEBIT/CREDIT)
- [ ] Merchant name extracted
- [ ] Account last 4 digits extracted (when present)
- [ ] Balance extracted (when present)
- [ ] Transaction ref extracted (when present)
- [ ] UPI ID extracted (when present)
- [ ] Date extracted (when present)

### 2.4 Confidence Scoring
- [ ] Confidence score between 0.0 and 1.0
- [ ] High confidence (0.9+) for clear matches
- [ ] Low confidence (<0.5) for unclear messages
- [ ] Failed parses return 0.0 confidence

**Notes:**
```
_______________________________________________________
_______________________________________________________
_______________________________________________________
```

---

## Part 3: Dashboard Screen

### 3.1 Month Summary Card
- [ ] Displays current month name
- [ ] Shows total spend amount
- [ ] Amount in JetBrains Mono font (tabular figures)
- [ ] Shows vs. last month percentage
- [ ] Navy gradient background (#0F2744 → #1A3A62)
- [ ] Budget progress bar visible
- [ ] Category chips scroll horizontally

### 3.2 Category Breakdown
- [ ] Donut chart displays
- [ ] Category colors match design system
- [ ] Legend shows all categories
- [ ] Amounts in JetBrains Mono font
- [ ] Percentages calculated correctly
- [ ] Chart animates on load

### 3.3 Insight Carousel
- [ ] Insight cards display
- [ ] Can swipe left/right
- [ ] Different colored backgrounds by type
- [ ] Dismiss button (×) visible
- [ ] Can dismiss cards
- [ ] Smooth scrolling

### 3.4 Recent Transactions
- [ ] Transaction list displays
- [ ] Each item is 72dp height (fixed)
- [ ] Category icons with colored backgrounds
- [ ] Transaction names visible
- [ ] Amounts right-aligned
- [ ] Amounts in JetBrains Mono font
- [ ] Debits in Text Primary color (#0F172A)
- [ ] Credits in Savings Green (#00A86B) with + prefix
- [ ] Timestamps visible
- [ ] Dividers between items

### 3.5 Quick Actions
- [ ] 4 action buttons visible
- [ ] Icons display correctly
- [ ] Labels visible
- [ ] Buttons are tappable
- [ ] Grid layout (2x2)

### 3.6 Interactions
- [ ] Pull to refresh works
- [ ] Refresh indicator shows
- [ ] Data reloads after refresh
- [ ] Smooth scrolling (60 FPS)
- [ ] No layout shifts
- [ ] No flickering

### 3.7 Loading States
- [ ] Skeleton loading shows initially
- [ ] Shimmer animation works
- [ ] Transitions smoothly to real content
- [ ] No blank white screens

**Notes:**
```
_______________________________________________________
_______________________________________________________
_______________________________________________________
```

---

## Part 4: Navigation & Onboarding

### 4.1 First Launch (Fresh Install)
- [ ] Welcome screen appears first
- [ ] Can navigate to Budget Setup
- [ ] Can navigate to SMS Permission
- [ ] Can complete onboarding
- [ ] Lands on Dashboard after completion
- [ ] Cannot go back to onboarding screens

### 4.2 Navigation Guards
- [ ] Cannot access Dashboard before onboarding
- [ ] Redirects to onboarding if incomplete
- [ ] Allows access to Dashboard after onboarding
- [ ] Prevents going back to onboarding

### 4.3 Subsequent Launches
- [ ] Close and reopen app
- [ ] Lands directly on Dashboard
- [ ] No onboarding screens shown
- [ ] Navigation state persists

### 4.4 Navigation Flow
- [ ] Bottom navigation works
- [ ] Can navigate between tabs
- [ ] Active tab highlighted
- [ ] Back button works correctly
- [ ] No navigation loops

**Notes:**
```
_______________________________________________________
_______________________________________________________
_______________________________________________________
```

---

## Part 5: Backend Services

### 5.1 Merchant Normalizer (Python)
- [ ] Service starts: `docker-compose up merchant-normalizer`
- [ ] Health check works: `curl http://localhost:8001/health`
- [ ] Returns: `{"status":"healthy"}`
- [ ] Normalize endpoint works
- [ ] Returns normalized merchant names
- [ ] Confidence scores included
- [ ] Categories assigned correctly
- [ ] Performance: <100ms for 50 merchants

### 5.2 SMS Parser Service (Node.js)
- [ ] Tests pass: `npm test` (22 tests)
- [ ] Batch processing works
- [ ] Single HTTP call for all merchants
- [ ] Graceful degradation if normalizer fails
- [ ] SMS hash generation works
- [ ] Performance: <300ms for 500 messages

**Notes:**
```
_______________________________________________________
_______________________________________________________
_______________________________________________________
```

---

## Part 6: Integration Testing

### 6.1 End-to-End Flow
- [ ] Read SMS from inbox
- [ ] Parse SMS messages
- [ ] Extract transaction data
- [ ] Display in UI
- [ ] No errors or crashes
- [ ] Performance acceptable (<2s total)

### 6.2 Data Accuracy
- [ ] Amounts match SMS
- [ ] Transaction types correct
- [ ] Merchant names extracted
- [ ] Dates/timestamps correct
- [ ] No data loss

### 6.3 Error Handling
- [ ] Handles invalid SMS gracefully
- [ ] Handles permission denial
- [ ] Handles network errors
- [ ] Shows error messages to user
- [ ] Doesn't crash on errors

**Notes:**
```
_______________________________________________________
_______________________________________________________
_______________________________________________________
```

---

## Part 7: Performance Testing

### 7.1 SMS Reading
- [ ] 50 messages: <500ms ✓ Actual: _______ms
- [ ] 100 messages: <1000ms ✓ Actual: _______ms
- [ ] No memory leaks
- [ ] No UI freezing

### 7.2 SMS Parsing
- [ ] 50 messages: <100ms ✓ Actual: _______ms
- [ ] 100 messages: <200ms ✓ Actual: _______ms
- [ ] Parallel processing works
- [ ] No blocking UI thread

### 7.3 Dashboard Loading
- [ ] First paint: <1s ✓ Actual: _______ms
- [ ] Full load: <2s ✓ Actual: _______ms
- [ ] Smooth animations
- [ ] No jank or stuttering

### 7.4 Memory Usage
- [ ] Initial: <100MB ✓ Actual: _______MB
- [ ] After 100 SMS: <150MB ✓ Actual: _______MB
- [ ] No memory leaks over time
- [ ] Stable memory usage

**Notes:**
```
_______________________________________________________
_______________________________________________________
_______________________________________________________
```

---

## Part 8: Design System Compliance

### 8.1 Typography
- [ ] Plus Jakarta Sans for all text
- [ ] JetBrains Mono for all amounts
- [ ] Tabular figures on amounts
- [ ] Correct font weights (400, 500, 600)
- [ ] Correct font sizes (sp values)

### 8.2 Colors
- [ ] Artha Navy (#0F2744) for primary
- [ ] Savings Green (#00A86B) for CTAs
- [ ] Canvas White (#FFFFFF) for backgrounds
- [ ] Surface Soft (#F8FAFC) for secondary backgrounds
- [ ] Text Primary (#0F172A) for main text
- [ ] Category colors match design system

### 8.3 Spacing
- [ ] 4dp base grid
- [ ] 24dp screen horizontal padding
- [ ] Correct spacing between elements
- [ ] No inconsistent spacing

### 8.4 Components
- [ ] Border radius: 12dp (buttons), 16dp (cards)
- [ ] Button height: 52dp
- [ ] Transaction item height: 72dp (fixed)
- [ ] Touch targets: ≥44x44dp
- [ ] Shadows match design system

**Notes:**
```
_______________________________________________________
_______________________________________________________
_______________________________________________________
```

---

## 🐛 Issues Found

| # | Component | Issue | Severity | Status |
|---|-----------|-------|----------|--------|
| 1 | | | High/Med/Low | Open/Fixed |
| 2 | | | High/Med/Low | Open/Fixed |
| 3 | | | High/Med/Low | Open/Fixed |
| 4 | | | High/Med/Low | Open/Fixed |
| 5 | | | High/Med/Low | Open/Fixed |

---

## ✅ Final Sign-Off

### Critical Components
- [ ] SMS Reader works correctly
- [ ] SMS Parser works correctly
- [ ] Dashboard displays correctly
- [ ] Navigation works correctly
- [ ] No critical bugs

### Performance
- [ ] All performance targets met
- [ ] No memory leaks
- [ ] Smooth UI (60 FPS)

### Design
- [ ] Matches design system
- [ ] Typography correct
- [ ] Colors correct
- [ ] Spacing correct

### Ready for Next Phase?
- [ ] YES - All tests pass, ready to proceed
- [ ] NO - Issues need to be fixed first

**Tested By:** _______________________

**Date:** _______________________

**Signature:** _______________________

---

## 📝 Additional Notes

```
_______________________________________________________
_______________________________________________________
_______________________________________________________
_______________________________________________________
_______________________________________________________
_______________________________________________________
_______________________________________________________
_______________________________________________________
```

---

**End of Checklist**
