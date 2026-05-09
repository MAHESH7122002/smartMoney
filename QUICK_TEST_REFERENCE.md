# Quick Test Reference Card

## 🚀 Quick Start (5 Minutes)

### 1. Start the Mobile App
```bash
cd apps/mobile
npm install
npm start
# Press 'a' for Android
```

### 2. Test SMS Reader (On Device)
```bash
# The app should request SMS permission during onboarding
# Grant permission when prompted
# Navigate to Dashboard to see if it loads
```

### 3. Test SMS Parser (Package)
```bash
cd packages/sms-regex
npm test
# Expected: ✅ Successful: 50/50 (100.0%)
```

---

## 📱 Essential Mobile Tests

### Test 1: SMS Permission (2 min)
1. Open app
2. Complete onboarding until SMS permission screen
3. Click "Grant SMS Permission"
4. ✅ **Pass**: Android dialog appears and permission is granted

### Test 2: SMS Reading (3 min)
1. Add test screen code (see guide)
2. Click "Read SMS Inbox"
3. ✅ **Pass**: Bank SMS messages are displayed

### Test 3: SMS Parsing (2 min)
1. Add parser test screen code (see guide)
2. Click "Run Parser Tests"
3. ✅ **Pass**: All 3 samples parse successfully with 90%+ confidence

### Test 4: Dashboard UI (2 min)
1. Complete onboarding
2. Land on Dashboard
3. ✅ **Pass**: All UI elements visible (summary card, chart, transactions, actions)

### Test 5: Navigation Flow (3 min)
1. Uninstall and reinstall app
2. Complete onboarding
3. Close and reopen app
4. ✅ **Pass**: Lands directly on Dashboard (no onboarding loop)

---

## 🔧 Backend Service Tests

### Test Merchant Normalizer (2 min)
```bash
cd apps/sms-parser
docker-compose up merchant-normalizer

# In another terminal:
curl http://localhost:8001/health
# Expected: {"status":"healthy"}

curl -X POST http://localhost:8001/normalize \
  -H "Content-Type: application/json" \
  -d '{"merchants": ["SWIGGY BANGALORE"]}'
# Expected: {"results":[{"raw":"SWIGGY BANGALORE","normalized":"Swiggy",...}]}
```

### Test SMS Parser Service (2 min)
```bash
cd apps/sms-parser
npm install
npm test
# Expected: PASS (22 tests)
```

---

## 🐛 Quick Troubleshooting

| Issue | Quick Fix |
|-------|-----------|
| Permission not working | Rebuild: `npm run android` |
| SMS returns empty | Check you have bank SMS in inbox |
| Parser fails | Run: `cd packages/sms-regex && npm test` |
| Dashboard blank | Check onboarding is complete |
| Navigation loop | Clear app data and reinstall |
| Build fails | Delete `node_modules` and `npm install` |

---

## ✅ 30-Second Health Check

Run these commands to verify everything is working:

```bash
# 1. SMS Regex Parser
cd packages/sms-regex && npm test

# 2. SMS Parser Service
cd ../../apps/sms-parser && npm test

# 3. Mobile App (on device)
cd ../mobile && npm run android
```

**All Green?** ✅ You're ready to go!

---

## 📊 Expected Performance

| Component | Metric | Target |
|-----------|--------|--------|
| SMS Reading | 50 messages | <500ms |
| SMS Parsing | 50 messages | <100ms |
| Dashboard Load | First paint | <1s |
| Integration | End-to-end | <2s |

---

## 🎯 Critical Path Test (10 min)

This tests the most important user flow:

1. **Install app** (1 min)
2. **Complete onboarding** (2 min)
   - Welcome → Budget Setup → SMS Permission
3. **Grant SMS permission** (1 min)
4. **Land on Dashboard** (instant)
5. **Read SMS messages** (via test screen) (2 min)
6. **Parse messages** (via test screen) (2 min)
7. **Display transactions** (via integration test) (2 min)

✅ **Pass Criteria**: All steps complete without errors

---

## 📞 Need Help?

Check these files for detailed information:

- **Full Testing Guide**: `MOBILE_TESTING_GUIDE.md`
- **SMS Reader**: `SMS_READER_MODULE.md`
- **Navigation**: `NAVIGATION_DEBUG_SUMMARY.md`
- **Dashboard**: `apps/mobile/src/screens/README.md`
- **SMS Parser**: `SMS_PARSER_SERVICE.md`

---

**Last Updated**: 2024
**Version**: 1.0.0
