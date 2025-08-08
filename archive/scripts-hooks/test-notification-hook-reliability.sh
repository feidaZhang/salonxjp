#!/bin/bash

# Test Notification Hook Reliability
# Comprehensive testing to ensure EAGAIN errors are resolved

echo "🔍 Testing Notification Hook Reliability"
echo "========================================"

# Test 1: Empty input (common EAGAIN scenario)
echo "Test 1: Empty stdin input"
echo "" | ./scripts/notification-hook.js
echo "Exit code: $?"
echo ""

# Test 2: No input available
echo "Test 2: No input (/dev/null)"
./scripts/notification-hook.js < /dev/null
echo "Exit code: $?"
echo ""

# Test 3: JSON hook format (Claude Code format)
echo "Test 3: JSON hook data"
echo '{"content": "const customer = \"test\"", "filePath": "test.ts"}' | ./scripts/notification-hook.js
echo "Exit code: $?"
echo ""

# Test 4: Direct command line (testing mode)
echo "Test 4: Command line argument"
./scripts/notification-hook.js "const customer = 'test'; const hulk = 'bad';"
echo "Exit code: $?"
echo ""

# Test 5: Valid Japanese compliance
echo "Test 5: Compliant code"
./scripts/notification-hook.js "const okyakusama = '田中 太郎 様';"
echo "Exit code: $?"
echo ""

# Test 6: File input
echo "Test 6: File input"
echo "const customer = 'test';" > /tmp/test-hook.ts
./scripts/notification-hook.js "" /tmp/test-hook.ts
echo "Exit code: $?"
rm -f /tmp/test-hook.ts
echo ""

# Test 7: Rapid sequential execution (stress test)
echo "Test 7: Rapid sequential execution"
for i in {1..5}; do
  echo "Run $i:"
  echo "const test = 'ok';" | ./scripts/notification-hook.js
  echo "Exit code: $?"
done
echo ""

echo "✅ Reliability Testing Complete"
echo "If all exit codes are 0, EAGAIN errors are resolved!"