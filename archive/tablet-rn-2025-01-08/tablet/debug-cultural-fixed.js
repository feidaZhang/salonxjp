// Test the fixed cultural compliance validation
const forbiddenTexts = [
  "Welcome customer to our salon",
  "The client needs assistance",
  "User registration form",
  "顧客管理システム", // kokyaku - too formal
  "クライアント情報", // kurainto - English loanword
  "ユーザー登録", // yuza - English loanword
];

console.log("Testing forbidden texts with fixed logic:");
forbiddenTexts.forEach((text) => {
  console.log(`\nText: "${text}"`);

  // Test each forbidden term with the fixed logic
  const forbiddenTerms = [
    "customer",
    "customers",
    "client",
    "clients",
    "user",
    "users",
    "顧客",
    "こきゃく",
    "クライアント",
    "ユーザー",
  ];

  let hasViolation = false;
  forbiddenTerms.forEach((term) => {
    let regex;
    if (/^[a-zA-Z]+$/.test(term)) {
      // ASCII terms with word boundaries
      regex = new RegExp(`\\b${term}\\b`, "gi");
    } else {
      // Japanese terms without word boundaries
      regex = new RegExp(term, "gi");
    }

    if (regex.test(text)) {
      console.log(`  ✗ VIOLATION: Found '${term}'`);
      hasViolation = true;
    }
  });

  if (!hasViolation) {
    console.log(`  ✓ COMPLIANT: No violations found`);
  }
});
