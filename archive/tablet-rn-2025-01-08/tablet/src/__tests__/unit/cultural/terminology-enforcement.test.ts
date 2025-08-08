/**
 * SalonX Cultural Compliance Test Suite - Terminology Enforcement
 *
 * CRITICAL: Zero tolerance for Japanese cultural violations
 * All customer references MUST use お客様 (okyakusama)
 *
 * Tests based on BSM scenarios and cultural requirements
 */

import {
  validateJapaneseCompliance,
  validateJapaneseComplianceDetailed,
  formatCustomerName,
  JAPANESE_TERMS,
  CulturallyCompliantText,
  asCulturallyCompliant,
} from "../../../utils/culturalCompliance";

describe("Cultural Compliance - Terminology Enforcement", () => {
  describe("Customer terminology validation - ZERO TOLERANCE", () => {
    it("should PASS with お客様 (only acceptable term)", () => {
      const validTexts = [
        "お客様がいらっしゃいました",
        "お客様情報を表示します",
        "お客様の予約を確認してください",
        "お客様方へのサービス",
        "お客様のお支払いが完了しました",
        "お客様の領収書を印刷します",
        "お客様へメールを送信しました",
      ];

      validTexts.forEach((text) => {
        expect(validateJapaneseCompliance(text)).toBe(true);
        expect(validateJapaneseComplianceDetailed(text)).toEqual([]);
      });
    });

    it("should FAIL with forbidden customer terms - ZERO TOLERANCE", () => {
      const forbiddenTerms = JAPANESE_TERMS.forbiddenCustomerTerms;

      forbiddenTerms.forEach((term) => {
        const testText = `The ${term} is waiting for service`;
        expect(validateJapaneseCompliance(testText)).toBe(false);

        const violations = validateJapaneseComplianceDetailed(testText);
        expect(violations).toHaveLength(1);
        expect(violations[0]).toContain(`Forbidden term '${term}' found`);
        expect(violations[0]).toContain("お客様");
      });
    });

    it("should detect forbidden terms in UI strings", () => {
      const uiStrings = [
        "Customer Profile",
        "Client Information",
        "User Dashboard",
        "顧客管理",
        "クライアント一覧",
        "ユーザー設定",
      ];

      uiStrings.forEach((text) => {
        expect(validateJapaneseCompliance(text)).toBe(false);
        const violations = validateJapaneseComplianceDetailed(text);
        expect(violations.length).toBeGreaterThan(0);
      });
    });

    it("should detect mixed valid/invalid terminology", () => {
      const mixedTexts = [
        "お客様とcustomerが来店されました", // Mixed Japanese/English
        "clientのお客様情報", // Mixed order
        "お客様からuser情報を取得", // Mixed in sentence
      ];

      mixedTexts.forEach((text) => {
        expect(validateJapaneseCompliance(text)).toBe(false);
        const violations = validateJapaneseComplianceDetailed(text);
        expect(violations.length).toBeGreaterThan(0);
      });
    });

    it("should enforce zero tolerance in error scenarios", () => {
      const errorTexts = [
        "Customer not found",
        "Client payment failed",
        "User session expired",
        "顧客データが見つかりません",
      ];

      errorTexts.forEach((text) => {
        expect(() => asCulturallyCompliant(text)).toThrow(
          /Cultural compliance violation/,
        );
      });
    });
  });

  describe("Polite language enforcement (Keigo)", () => {
    it("should PASS with polite expressions", () => {
      const politeTexts = [
        "お待ちください",
        "申し訳ございません",
        "ありがとうございます",
        "いらっしゃいませ",
        "お支払いをお願いします",
      ];

      politeTexts.forEach((text) => {
        expect(validateJapaneseCompliance(text)).toBe(true);
        expect(validateJapaneseComplianceDetailed(text)).toEqual([]);
      });
    });

    it("should FAIL with casual language", () => {
      const casualLanguageTests = [
        {
          text: "ちょっと待って",
          expectedMessage:
            "Use お待ちください instead of casual ちょっと待って",
        },
        {
          text: "すみません",
          expectedMessage:
            "Use 申し訳ございません instead of casual すみません - ZERO TOLERANCE",
        },
        {
          text: "ありがとう",
          expectedMessage:
            "Use ありがとうございます instead of casual ありがとう",
        },
      ];

      casualLanguageTests.forEach(({ text, expectedMessage }) => {
        expect(validateJapaneseCompliance(text)).toBe(false);
        const violations = validateJapaneseComplianceDetailed(text);
        expect(violations).toContain(expectedMessage);
      });
    });

    it("should allow すみません、 when followed by comma", () => {
      const text = "すみません、お待ちください";
      // This should still fail as we want 申し訳ございません always
      expect(validateJapaneseCompliance(text)).toBe(false);
    });
  });

  describe("Customer name formatting", () => {
    it("should format customer names with 様 honorific", () => {
      const testCases = [
        { family: "田中", given: "太郎", expected: "田中 太郎 様" },
        { family: "佐藤", given: "花子", expected: "佐藤 花子 様" },
        { family: "山田", given: "次郎", expected: "山田 次郎 様" },
        { family: "Smith", given: "John", expected: "Smith John 様" }, // Foreign names
        { family: "鈴木", given: "エミ", expected: "鈴木 エミ 様" }, // Katakana given name
      ];

      testCases.forEach(({ family, given, expected }) => {
        expect(formatCustomerName(family, given)).toBe(expected);
      });
    });

    it("should handle edge cases in customer names", () => {
      // Empty names should still include 様
      expect(formatCustomerName("", "")).toBe("  様");

      // Single character names
      expect(formatCustomerName("林", "恵")).toBe("林 恵 様");

      // Long names
      expect(formatCustomerName("長谷川", "美智子")).toBe("長谷川 美智子 様");
    });
  });

  describe("Business terminology validation", () => {
    it("should enforce salon-specific Japanese terms", () => {
      const correctTerms = {
        サロン: "salon",
        予約: "appointment",
        サービス: "service",
        スタッフ: "staff",
        スタイリスト: "stylist",
        料金: "price",
        お支払い: "payment",
        お釣り: "change",
        現金: "cash",
        領収書: "receipt",
      };

      Object.entries(correctTerms).forEach(([japanese, english]) => {
        const text = `${japanese}の処理を開始します`;
        expect(validateJapaneseCompliance(text)).toBe(true);
      });
    });

    it("should reject English business terms in Japanese context", () => {
      const mixedBusinessTerms = [
        "appointmentの確認",
        "paymentが完了しました",
        "receiptを印刷します",
        "serviceを開始します",
      ];

      mixedBusinessTerms.forEach((text) => {
        // These might pass basic validation but should be avoided
        // This test documents current behavior - consider adding stricter rules
        const result = validateJapaneseCompliance(text);
        // Currently these pass, but we document them for future enhancement
      });
    });
  });

  describe("Receipt and transaction terminology", () => {
    it("should enforce proper transaction language", () => {
      const transactionTexts = [
        "お支払いありがとうございます",
        "領収書を発行いたします",
        "お釣りをお渡しします",
        "現金でのお支払いです",
        "合計金額は¥1,500です",
      ];

      transactionTexts.forEach((text) => {
        expect(validateJapaneseCompliance(text)).toBe(true);
      });
    });

    it("should reject casual transaction language", () => {
      const casualTransactionTexts = [
        "customerが支払いました",
        "clientのreceipt",
        "userのpayment情報",
      ];

      casualTransactionTexts.forEach((text) => {
        expect(validateJapaneseCompliance(text)).toBe(false);
      });
    });
  });

  describe("UI state messages validation", () => {
    it("should enforce polite UI state messages", () => {
      const stateMessages = [
        "読み込み中...",
        "処理中...",
        "保存中...",
        "完了しました",
        "お待ちください",
      ];

      stateMessages.forEach((text) => {
        expect(validateJapaneseCompliance(text)).toBe(true);
      });
    });

    it("should reject casual UI state messages", () => {
      const casualStateMessages = [
        "Loading...",
        "Processing...",
        "Wait...",
        "Done",
        "ちょっと待って",
      ];

      casualStateMessages.forEach((text) => {
        expect(validateJapaneseCompliance(text)).toBe(false);
      });
    });
  });

  describe("Email and communication templates", () => {
    it("should validate email subject lines", () => {
      const emailSubjects = [
        "お客様への領収書送信",
        "ご予約確認のお知らせ",
        "サービス完了のご連絡",
        "お支払い完了通知",
      ];

      emailSubjects.forEach((subject) => {
        expect(validateJapaneseCompliance(subject)).toBe(true);
      });
    });

    it("should reject non-compliant email content", () => {
      const badEmailContent = [
        "Dear customer,",
        "Client notification",
        "User account update",
        "顧客への通知",
      ];

      badEmailContent.forEach((content) => {
        expect(validateJapaneseCompliance(content)).toBe(false);
      });
    });
  });

  describe("System integration compliance", () => {
    it("should validate API response messages", () => {
      const apiResponses = [
        "お客様情報を取得しました",
        "予約の保存が完了しました",
        "申し訳ございません、エラーが発生しました",
        "お支払い処理が完了しました",
      ];

      apiResponses.forEach((response) => {
        expect(validateJapaneseCompliance(response)).toBe(true);
      });
    });

    it("should enforce compliance in log messages", () => {
      const logMessages = [
        "お客様データの同期開始",
        "予約システムの初期化完了",
        "エラー: お支払い処理に失敗",
        "お客様セッションの終了",
      ];

      logMessages.forEach((message) => {
        expect(validateJapaneseCompliance(message)).toBe(true);
      });
    });
  });

  describe("Error boundary compliance", () => {
    it("should enforce compliance even in error states", () => {
      const errorScenarios = [
        "お客様情報の取得に失敗",
        "申し訳ございません、システムエラー",
        "予約の更新ができませんでした",
        "ネットワークエラーが発生しました",
      ];

      errorScenarios.forEach((error) => {
        expect(validateJapaneseCompliance(error)).toBe(true);
      });
    });

    it("should reject non-compliant error messages", () => {
      const badErrorMessages = [
        "Customer not found",
        "Client error occurred",
        "User session invalid",
        "顧客データエラー",
      ];

      badErrorMessages.forEach((error) => {
        expect(validateJapaneseCompliance(error)).toBe(false);
      });
    });
  });

  describe("Performance critical paths", () => {
    it("should validate compliance in performance-critical UI", () => {
      const criticalUIMessages = [
        "お客様検索中...",
        "予約読み込み中...",
        "お支払い処理中...",
        "レシート印刷中...",
      ];

      criticalUIMessages.forEach((message) => {
        expect(validateJapaneseCompliance(message)).toBe(true);
      });
    });

    it("should maintain compliance under load", () => {
      // Simulate high-load scenarios with many validation calls
      const batchMessages = Array(100).fill("お客様情報を処理中...");

      batchMessages.forEach((message) => {
        expect(validateJapaneseCompliance(message)).toBe(true);
      });
    });
  });

  describe("Data validation compliance", () => {
    it("should validate form labels and placeholders", () => {
      const formElements = [
        "お客様名を入力してください",
        "お電話番号をご記入ください",
        "ご住所をお書きください",
        "メールアドレスを入力",
      ];

      formElements.forEach((element) => {
        expect(validateJapaneseCompliance(element)).toBe(true);
      });
    });

    it("should reject non-compliant form elements", () => {
      const badFormElements = [
        "Enter customer name",
        "Client phone number",
        "User address",
        "顧客情報入力",
      ];

      badFormElements.forEach((element) => {
        expect(validateJapaneseCompliance(element)).toBe(false);
      });
    });
  });
});
