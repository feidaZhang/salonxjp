/**
 * SalonX Japanese Cultural Compliance System
 *
 * CRITICAL: Zero tolerance for cultural violations
 * All customer references MUST use お客様 (okyakusama)
 * All pricing MUST include 税込 (tax included)
 * All error messages MUST use polite keigo
 */

export const JAPANESE_TERMS = {
  // Customer terminology (MANDATORY)
  customer: "お客様", // okyakusama - the ONLY acceptable term
  customers: "お客様方", // okyakusamagata - plural form

  // Forbidden customer terms (ZERO TOLERANCE)
  forbiddenCustomerTerms: [
    "customer",
    "customers",
    "client",
    "clients",
    "user",
    "users",
    "顧客",
    "こきゃく", // kokyaku - too formal/business-like
    "クライアント", // kurainto - English loanword not appropriate
    "ユーザー", // yuza - English loanword not appropriate
  ],

  // Business terminology
  salon: "サロン",
  appointment: "予約", // yoyaku
  service: "サービス",
  staff: "スタッフ",
  stylist: "スタイリスト",

  // Pricing and transactions
  price: "料金", // ryokin
  taxIncluded: "税込", // zeikomi - MANDATORY for all prices
  taxExcluded: "税抜", // zeibiki - avoid when possible
  total: "合計", // gokei
  payment: "お支払い", // oshiharai - polite form
  change: "お釣り", // otsuri - change (polite form)
  cash: "現金", // genkin - cash
  receipt: "領収書", // ryoushuusho - receipt
  confirm: "確認", // kakunin - confirmation

  // Time and date
  today: "本日", // honjitsu - polite form
  time: "時間", // jikan
  dateFormat: "YYYY年MM月DD日", // Standard Japanese date format

  // Polite expressions (MANDATORY for UI)
  pleaseWait: "お待ちください", // omachi kudasai
  loading: "読み込み中...", // yomikomichuu
  processing: "処理中...", // shorichu - processing state
  saving: "保存中...", // hozonchu - saving state
  success: "完了しました", // kanryou shimashita - completion
  thankYou: "ありがとうございます", // arigatou gozaimasu
  excuse: "申し訳ございません", // moushiwake gozaimasen - for errors
  welcome: "いらっしゃいませ", // irasshaimase - customer greeting

  // Error messages (MUST use keigo)
  genericError: "申し訳ございません、エラーが発生しました",
  networkError: "申し訳ございません、接続エラーが発生しました",
  validationError: "入力内容をご確認ください",
  paymentError: "申し訳ございません、お支払い処理でエラーが発生しました",
  insufficientPaymentError: "お支払い金額が不足しております",

  // Receipt-specific error messages
  receiptGenerationError: "申し訳ございません、領収書の作成に失敗しました",
  receiptEmailError: "申し訳ございません、メール送信に失敗しました",
  receiptNotFoundError: "申し訳ございません、領収書が見つかりません",
  invalidEmailError: "メールアドレスの形式が正しくありません",
  pdfGenerationError: "申し訳ございません、PDF作成に失敗しました",
  emailDeliveryError: "申し訳ございません、メール配信に失敗しました",

  // Success messages
  saveSuccess: "保存しました",
  updateSuccess: "更新しました",
  deleteSuccess: "削除しました",

  // Receipt success messages
  receiptGeneratedSuccess: "領収書を作成しました",
  receiptEmailSentSuccess: "領収書をメール送信しました",
  pdfDownloadReady: "PDF領収書の準備ができました",
} as const;

/**
 * Validates text for Japanese cultural compliance
 * Returns true if compliant, false if violations found
 */
export function validateJapaneseCompliance(text: string): boolean {
  // Check for forbidden customer terms
  const hasForbiddenTerms = JAPANESE_TERMS.forbiddenCustomerTerms.some(
    (term) => {
      // Handle ASCII terms with word boundaries, Japanese terms without
      const regex = /^[a-zA-Z]+$/.test(term)
        ? new RegExp(`\\b${term}\\b`, "gi")
        : new RegExp(term, "gi");
      return regex.test(text);
    },
  );

  if (hasForbiddenTerms) {
    return false;
  }

  // Check for casual language in UI (should be polite) - ZERO TOLERANCE
  const casualPatterns = [
    /ちょっと待って/,
    /すみません/, // Zero tolerance - always require 申し訳ございません
    /ありがとう(?!ございます)/,
    /Loading\.{3}/, // English loading messages not allowed
    /Processing\.{3}/, // English processing messages not allowed
    /Wait\.{3}/, // English wait messages not allowed
    /Done/, // English completion messages not allowed
  ];

  const hasCasualLanguage = casualPatterns.some((pattern) =>
    pattern.test(text),
  );

  return !hasCasualLanguage;
}

/**
 * Detailed validation that returns specific violations
 */
export function validateJapaneseComplianceDetailed(text: string): string[] {
  const violations: string[] = [];

  // Check for forbidden customer terms
  JAPANESE_TERMS.forbiddenCustomerTerms.forEach((term) => {
    // Handle ASCII terms with word boundaries, Japanese terms without
    const regex = /^[a-zA-Z]+$/.test(term)
      ? new RegExp(`\\b${term}\\b`, "gi")
      : new RegExp(term, "gi");
    if (regex.test(text)) {
      violations.push(
        `Forbidden term '${term}' found. Use '${JAPANESE_TERMS.customer}' instead.`,
      );
    }
  });

  // Check for casual language in UI (should be polite) - ZERO TOLERANCE
  const casualPatterns = [
    {
      pattern: /ちょっと待って/,
      message: "Use お待ちください instead of casual ちょっと待って",
    },
    {
      pattern: /すみません/,
      message:
        "Use 申し訳ございません instead of casual すみません - ZERO TOLERANCE",
    },
    {
      pattern: /ありがとう(?!ございます)/,
      message: "Use ありがとうございます instead of casual ありがとう",
    },
    {
      pattern: /Loading\.{3}/,
      message: "Use 読み込み中... instead of English Loading...",
    },
    {
      pattern: /Processing\.{3}/,
      message: "Use 処理中... instead of English Processing...",
    },
    {
      pattern: /Wait\.{3}/,
      message: "Use お待ちください instead of English Wait...",
    },
    {
      pattern: /Done/,
      message:
        "Use 完了 or appropriate Japanese completion message instead of English Done",
    },
  ];

  casualPatterns.forEach(({ pattern, message }) => {
    if (pattern.test(text)) {
      violations.push(message);
    }
  });

  return violations;
}

/**
 * Formats customer name in proper Japanese style
 * Family name first, followed by given name, with 様 (sama) honorific
 */
export function formatCustomerName(
  familyName: string,
  givenName: string,
): string {
  return `${familyName} ${givenName} 様`;
}

/**
 * Calculates tax-included price (10% consumption tax)
 * @param baseAmount - Base amount before tax
 * @returns Tax-included amount
 */
export function calculateTaxInclusivePrice(baseAmount: number): number {
  return Math.floor(baseAmount * 1.1);
}

/**
 * Calculates tax amount only
 * @param baseAmount - Base amount before tax
 * @returns Tax amount
 */
export function calculateTaxAmount(baseAmount: number): number {
  return Math.floor(baseAmount * 0.1);
}

/**
 * Formats price with Japanese currency and tax notation
 * @param amount - The price amount (already tax-included if includeTax is true)
 * @param includeTax - Whether to show 税込 or 税抜 label (does NOT calculate tax)
 */
export function formatPrice(amount: number, includeTax = true): string {
  const formattedAmount = new Intl.NumberFormat("ja-JP").format(amount);
  const taxLabel = includeTax ? "税込" : "税抜";

  return `¥${formattedAmount} (${taxLabel})`;
}

/**
 * Formats Japanese phone number: XXX-XXXX-XXXX
 */
export function formatJapanesePhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, "");

  if (cleaned.length === 11) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7)}`;
  } else if (cleaned.length === 10) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }

  return phone; // Return original if doesn't match expected format
}

/**
 * Formats currency in Japanese style with ¥ symbol
 * Japanese yen doesn't use decimal places, so we round to whole numbers
 */
export function formatJapaneseCurrency(amount: number): string {
  const rounded = Math.floor(amount); // Japanese currency rounds down for decimals
  return `¥${rounded.toLocaleString("ja-JP")}`;
}

/**
 * Formats date in Japanese standard format: YYYY年MM月DD日
 */
export function formatJapaneseDate(date: Date): string {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${year}年${month}月${day}日`;
}

/**
 * Formats time in Japanese 24-hour format
 */
export function formatJapaneseTime(date: Date): string {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  return `${hours}:${minutes.toString().padStart(2, "0")}`;
}

/**
 * Creates polite loading message based on context
 */
export function getLoadingMessage(context?: string): string {
  const baseMessage = JAPANESE_TERMS.loading;

  if (context) {
    const contextMessages: Record<string, string> = {
      appointments: "予約情報を読み込み中...",
      customers: "お客様情報を読み込み中...",
      payments: "お支払い情報を読み込み中...",
      reports: "レポートを作成中...",
    };

    return contextMessages[context] || baseMessage;
  }

  return baseMessage;
}

/**
 * Creates polite error message based on error type
 */
export function getErrorMessage(errorType?: string): string {
  const errorMessages: Record<string, string> = {
    network: JAPANESE_TERMS.networkError,
    validation: JAPANESE_TERMS.validationError,
    generic: JAPANESE_TERMS.genericError,
    payment: JAPANESE_TERMS.paymentError,
    payment_failed: JAPANESE_TERMS.paymentError,
    insufficient_payment: JAPANESE_TERMS.insufficientPaymentError,
    "receipt-generation": JAPANESE_TERMS.receiptGenerationError,
    "receipt-email": JAPANESE_TERMS.receiptEmailError,
    "receipt-not-found": JAPANESE_TERMS.receiptNotFoundError,
    "invalid-email": JAPANESE_TERMS.invalidEmailError,
    "pdf-generation": JAPANESE_TERMS.pdfGenerationError,
    "email-delivery": JAPANESE_TERMS.emailDeliveryError,
  };

  return errorMessages[errorType || "generic"] || JAPANESE_TERMS.genericError;
}

/**
 * Creates polite success message based on action type
 */
export function getSuccessMessage(actionType?: string): string {
  const successMessages: Record<string, string> = {
    save: JAPANESE_TERMS.saveSuccess,
    update: JAPANESE_TERMS.updateSuccess,
    delete: JAPANESE_TERMS.deleteSuccess,
    "receipt-generated": JAPANESE_TERMS.receiptGeneratedSuccess,
    "receipt-email-sent": JAPANESE_TERMS.receiptEmailSentSuccess,
    "pdf-ready": JAPANESE_TERMS.pdfDownloadReady,
  };

  return successMessages[actionType || "save"] || JAPANESE_TERMS.saveSuccess;
}

/**
 * Creates contextual receipt message with cultural compliance
 */
export function getReceiptMessage(
  context: "generation" | "email" | "download",
  isSuccess: boolean,
  error?: string,
): string {
  if (isSuccess) {
    switch (context) {
      case "generation":
        return JAPANESE_TERMS.receiptGeneratedSuccess;
      case "email":
        return JAPANESE_TERMS.receiptEmailSentSuccess;
      case "download":
        return JAPANESE_TERMS.pdfDownloadReady;
      default:
        return JAPANESE_TERMS.saveSuccess;
    }
  } else {
    switch (context) {
      case "generation":
        return error || JAPANESE_TERMS.receiptGenerationError;
      case "email":
        return error || JAPANESE_TERMS.receiptEmailError;
      case "download":
        return error || JAPANESE_TERMS.pdfGenerationError;
      default:
        return error || JAPANESE_TERMS.genericError;
    }
  }
}

/**
 * Validates and enforces cultural compliance at runtime
 * Throws error if violations found (zero tolerance)
 */
export function enforceCompliance(text: string, context: string): void {
  const violations = validateJapaneseComplianceDetailed(text);

  if (violations.length > 0) {
    throw new Error(
      `Cultural compliance violation in ${context}:\n${violations.join("\n")}`,
    );
  }
}

/**
 * Type guard for ensuring text is culturally compliant
 */
export type CulturallyCompliantText = string & {
  __brand: "culturally-compliant";
};

export function asCulturallyCompliant(text: string): CulturallyCompliantText {
  enforceCompliance(text, "runtime validation");
  return text as CulturallyCompliantText;
}
