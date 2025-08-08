/**
 * Japanese Font Configuration for SalonX Tablet
 * Optimized font rendering for Japanese text on iPad
 */

import { Platform } from "react-native";
import React from "react";
import { Text, TextProps } from "react-native";

/**
 * Japanese font family selection
 * Uses system fonts optimized for Japanese character rendering
 */
export const JapaneseFonts = {
  // Primary Japanese font - best rendering quality
  regular: Platform.select({
    ios: "Hiragino Sans",
    android: "NotoSansCJK-Regular",
    default: "System",
  }),

  // Medium weight for emphasis
  medium: Platform.select({
    ios: "Hiragino Sans",
    android: "NotoSansCJK-Medium",
    default: "System",
  }),

  // Bold weight for headings
  bold: Platform.select({
    ios: "Hiragino Sans",
    android: "NotoSansCJK-Bold",
    default: "System",
  }),

  // Monospace for codes/IDs
  monospace: Platform.select({
    ios: "Courier New",
    android: "monospace",
    default: "monospace",
  }),
} as const;

/**
 * Japanese text optimization settings
 */
export const JapaneseTextConfig = {
  // Android-specific optimizations
  android: {
    includeFontPadding: false,
    textAlignVertical: "center" as const,
    allowFontScaling: true,
  },

  // iOS-specific optimizations
  ios: {
    allowFontScaling: true,
    adjustsFontSizeToFit: false,
  },
} as const;

/**
 * Optimized Text component for Japanese rendering
 */
interface JapaneseTextProps extends TextProps {
  weight?: "regular" | "medium" | "bold";
  children: React.ReactNode;
}

export const JapaneseText: React.FC<JapaneseTextProps> = ({
  style,
  weight = "regular",
  children,
  ...props
}) => {
  const fontFamily = JapaneseFonts[weight];
  const platformConfig =
    Platform.OS === "android"
      ? JapaneseTextConfig.android
      : JapaneseTextConfig.ios;

  return (
    <Text
      style={[
        {
          fontFamily,
          ...platformConfig,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </Text>
  );
};

/**
 * Japanese input field configuration
 */
export const JapaneseInputConfig = {
  keyboardType: "default" as const,
  autoComplete: "off" as const,
  autoCorrect: false,
  spellCheck: false,
  selectTextOnFocus: false,
  blurOnSubmit: false,
  keyboardAppearance: "light" as const,
  returnKeyType: "done" as const,
} as const;

/**
 * Japanese text measurement utilities
 */
export const JapaneseTextUtils = {
  estimateTextWidth(text: string, fontSize: number): number {
    const japaneseCharRegex = /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/g;
    let width = 0;

    for (const char of text) {
      if (japaneseCharRegex.test(char)) {
        width += fontSize * 1.2;
      } else {
        width += fontSize * 0.6;
      }
    }

    return width;
  },

  hasJapaneseCharacters(text: string): boolean {
    const japaneseCharRegex = /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/g;
    return japaneseCharRegex.test(text);
  },

  formatCustomerName(familyName: string, givenName: string): string {
    return `${familyName} ${givenName} 様`;
  },

  formatFormalCustomerName(familyName: string, givenName: string): string {
    return `${familyName}${givenName} 様`;
  },
} as const;

/**
 * Common Japanese text constants for salon use
 */
export const JapaneseConstants = {
  customer: "お客様",
  customers: "お客様",
  appointment: "予約",
  service: "サービス",
  treatment: "施術",
  staff: "スタッフ",
  salon: "サロン",
  today: "今日",
  tomorrow: "明日",
  yesterday: "昨日",
  time: "時間",
  date: "日付",
  save: "保存",
  cancel: "キャンセル",
  delete: "削除",
  edit: "編集",
  add: "追加",
  search: "検索",
  completed: "完了",
  pending: "保留中",
  cancelled: "キャンセル済み",
  confirmed: "確認済み",
  loading: "読み込み中...",
  error: "申し訳ございません、エラーが発生しました",
  success: "成功しました",
  noData: "データがありません",
  apologeticError: "申し訳ございません、エラーが発生しました",
  pleaseWait: "しばらくお待ちください",
  thankYou: "ありがとうございます",
} as const;

export default JapaneseFonts;
