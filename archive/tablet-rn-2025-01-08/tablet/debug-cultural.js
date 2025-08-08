// Debug script for cultural compliance validation
const fs = require("fs");

// Read the TypeScript file and do basic string analysis
const fileContent = fs.readFileSync(
  "./src/utils/culturalCompliance.ts",
  "utf8",
);

// Extract forbidden terms array manually
const match = fileContent.match(/forbiddenCustomerTerms:\s*\[([\s\S]*?)\]/);
if (match) {
  console.log("Found forbidden terms section:", match[1]);
}

// Test the specific forbidden texts from the test
const forbiddenTexts = [
  "Welcome customer to our salon",
  "The client needs assistance",
  "User registration form",
  "顧客管理システム", // kokyaku - too formal
  "クライアント情報", // kurainto - English loanword
  "ユーザー登録", // yuza - English loanword
];

console.log("\nTesting forbidden texts manually:");
forbiddenTexts.forEach((text) => {
  console.log(`Text: "${text}"`);
  console.log(`  Contains 'customer':`, /\bcustomer\b/gi.test(text));
  console.log(`  Contains 'client':`, /\bclient\b/gi.test(text));
  console.log(`  Contains 'user':`, /\buser\b/gi.test(text));
  console.log(`  Contains '顧客':`, /\b顧客\b/gi.test(text));
  console.log("---");
});
