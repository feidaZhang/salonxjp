/**
 * LINE Message Templates for SalonX
 * ==================================
 *
 * Japanese message templates for salon customer communication
 * Features:
 * - Perfect Japanese cultural compliance with お客様 terminology
 * - Proper keigo (polite language) throughout
 * - Rich message templates with images and actions
 * - Appointment-specific templates with date/time formatting
 * - Payment confirmation with Japanese currency formatting
 * - Service completion messages with appropriate gratitude
 *
 * All messages follow Japanese business communication standards
 * Date format:  YYYY年MM月DD日, _Time format:  HH, _000 with comma separators
 */

import { JAPANESE_TERMS_TERMS, _formatJapaneseCurrency, _formatJapaneseDate, _ } from "../../culturalCompliance";
import type {
  FlexMessage, _MessageTemplate, _QuickReply, _TemplateAction, _} from "./client";

// ============================================================================
// MESSAGE TEMPLATE TYPES
// ============================================================================

export interface _AppointmentData {
  appointmentId:  string;
  customerName, ):  FlexMessage {
  const formattedDate = formatJapaneseDate(data.appointmentDate);
  const formattedPrice = formatJapaneseCurrency(data.price);

  return {
    type, _altText:  `ご予約ありがとうございます - ${data.serviceName}`, contents:  {
      type, hero:  {
        type, _layout:  "vertical", _contents:  [
          {
            type, _text:  "ご予約確認", _size:  "xl", _color:  "#ffffff", _weight:  "bold", _align:  "center", _}, _], _paddingAll:  "20px", _color:  "#1a202c", _}, body:  {
        type, _layout:  "vertical", _contents:  [
          {
            type, _text:  `${data.customerName} 様`, _size:  "lg", _color:  "#1a202c", _weight:  "bold", _margin:  "none", _}, {
            type:  "text", _text:  "この度はご予約ありがとうございます。", _size:  "sm", _color:  "#666666", _margin:  "sm", _}, {
            type:  "separator", _margin:  "lg", _}, {
            type:  "box", _layout:  "vertical", _margin:  "lg", _contents:  [
              {
                type, _layout:  "baseline", _contents:  [
                  {
                    type, _text:  "サービス", _color:  "#666666", _size:  "sm", _}, {
                    type:  "text", _text:  data.serviceName, _color:  "#1a202c", _size:  "sm", _weight:  "bold", _}, _], _}, {
                type:  "box", _layout:  "baseline", _margin:  "sm", _contents:  [
                  {
                    type, _text:  "担当スタッフ", _color:  "#666666", _size:  "sm", _}, {
                    type:  "text", _text:  data.staffName, _color:  "#1a202c", _size:  "sm", _weight:  "bold", _}, _], _}, {
                type:  "box", _layout:  "baseline", _margin:  "sm", _contents:  [
                  {
                    type, _text:  "日時", _color:  "#666666", _size:  "sm", _}, {
                    type:  "text", _text:  `${formattedDate.long} ${data.appointmentTime}`, _color:  "#1a202c", _size:  "sm", _weight:  "bold", _}, _], _}, {
                type:  "box", _layout:  "baseline", _margin:  "sm", _contents:  [
                  {
                    type, _text:  "所要時間", _color:  "#666666", _size:  "sm", _}, {
                    type:  "text", _text:  `約${data.duration}分`, _color:  "#1a202c", _size:  "sm", _}, _], _}, {
                type:  "box", _layout:  "baseline", _margin:  "sm", _contents:  [
                  {
                    type, _text:  "料金", _color:  "#666666", _size:  "sm", _}, {
                    type:  "text", _text:  `${formattedPrice} ${JAPANESE_TERMS.taxIncluded}`, _color:  "#1a202c", _size:  "sm", _weight:  "bold", _}, _], _}, _], _}, _...(data.salonAddress
            ? [
                {
                  type:  "separator", _margin:  "lg", _}, {
                  type:  "box", _layout:  "vertical", _margin:  "lg", _contents:  [
                    {
                      type, _text:  data.salonName, _color:  "#1a202c", _size:  "sm", _weight:  "bold", _}, {
                      type:  "text", _text:  data.salonAddress, _color:  "#666666", _size:  "xs", _margin:  "xs", _}, _...(data.salonPhone
                      ? [
                          {
                            type:  "text", _text:  `TEL, _color:  "#666666", _size:  "xs", _margin:  "xs", _}, _]:  []), _], _}, _]:  []), _...(data.notes
            ? [
                {
                  type:  "separator", _margin:  "lg", _}, {
                  type:  "text", _text:  "備考", _color:  "#666666", _size:  "sm", _margin:  "lg", _}, {
                  type:  "text", _text:  data.notes, _color:  "#1a202c", _size:  "sm", _margin:  "xs", _}, _]:  []), _], _paddingAll:  "20px", _}, footer:  {
        type, _layout:  "vertical", _contents:  [
          {
            type, _text:  "ご来店をお待ちしております", _color:  "#666666", _size:  "xs", _align:  "center", _}, _], _paddingAll:  "10px", _}, _}, _};
}

/**
 * Simple text appointment confirmation
 */
export function _createAppointmentConfirmationText(
  data:  AppointmentData, ):  string {
  const formattedDate = formatJapaneseDate(data.appointmentDate);
  const formattedPrice = formatJapaneseCurrency(data.price);

  return `【ご予約確認】

${data.customerName} 様

この度はご予約ありがとうございます。

■ ご予約内容
サービス, ):  FlexMessage {
  const formattedDate = formatJapaneseDate(data.appointmentDate);
  const _isToday =
    data.appointmentDate.toDateString() === new Date().toDateString();
  const _isTomorrow =
    data.appointmentDate.toDateString() ===
    new Date(Date.now() + 24 * 60 * 60 * 1000).toDateString();

  const timePrefix = "";
  if (isToday) {
    timePrefix = "本日 ";
  } else if (isTomorrow) {
    timePrefix = "明日 ";
  }

  return {
    type, _altText:  `${timePrefix}のご予約のご案内 - ${data.serviceName}`, contents:  {
      type, hero:  {
        type, _layout:  "vertical", _contents:  [
          {
            type, _text:  "予約のご案内", _size:  "xl", _color:  "#ffffff", _weight:  "bold", _align:  "center", _}, _], _paddingAll:  "20px", _color:  "#2563eb", _}, body:  {
        type, _layout:  "vertical", _contents:  [
          {
            type, _text:  `${data.customerName} 様`, _size:  "lg", _color:  "#1a202c", _weight:  "bold", _margin:  "none", _}, {
            type:  "text", _text:  `${timePrefix}のご予約のご案内です。`, _size:  "sm", _color:  "#666666", _margin:  "sm", _}, {
            type:  "separator", _margin:  "lg", _}, {
            type:  "box", _layout:  "vertical", _margin:  "lg", _contents:  [
              {
                type, _layout:  "baseline", _contents:  [
                  {
                    type, _text:  "サービス", _color:  "#666666", _size:  "sm", _}, {
                    type:  "text", _text:  data.serviceName, _color:  "#1a202c", _size:  "sm", _weight:  "bold", _}, _], _}, {
                type:  "box", _layout:  "baseline", _margin:  "sm", _contents:  [
                  {
                    type, _text:  "担当スタッフ", _color:  "#666666", _size:  "sm", _}, {
                    type:  "text", _text:  data.staffName, _color:  "#1a202c", _size:  "sm", _weight:  "bold", _}, _], _}, {
                type:  "box", _layout:  "baseline", _margin:  "sm", _contents:  [
                  {
                    type, _text:  "日時", _color:  "#666666", _size:  "sm", _}, {
                    type:  "text", _text:  `${formattedDate.long} ${data.appointmentTime}`, _color:  "#1a202c", _size:  "sm", _weight:  "bold", _}, _], _}, _], _}, {
            type:  "separator", _margin:  "lg", _}, {
            type:  "box", _layout:  "vertical", _margin:  "lg", _contents:  [
              {
                type, _text:  data.salonName, _color:  "#1a202c", _size:  "sm", _weight:  "bold", _}, _...(data.salonAddress
                ? [
                    {
                      type:  "text", _text:  data.salonAddress, _color:  "#666666", _size:  "xs", _margin:  "xs", _}, _]:  []), _...(data.salonPhone
                ? [
                    {
                      type:  "text", _text:  `TEL, _color:  "#666666", _size:  "xs", _margin:  "xs", _}, _]:  []), _], _}, _...(data.cancellationDeadline
            ? [
                {
                  type:  "separator", _margin:  "lg", _}, {
                  type:  "text", _text:  `キャンセルの場合は${formatJapaneseDate(data.cancellationDeadline).long}までにお電話でご連絡ください。`, _color:  "#dc2626", _size:  "xs", _margin:  "lg", _}, _]:  []), _], _paddingAll:  "20px", _}, footer:  {
        type, _layout:  "vertical", _contents:  [
          {
            type, _text:  "お気をつけてお越しください", _color:  "#666666", _size:  "xs", _align:  "center", _}, _], _paddingAll:  "10px", _}, _}, _};
}

/**
 * Simple text appointment reminder
 */
export function _createAppointmentReminderText(data:  ReminderData), ):  FlexMessage {
  const formattedSubtotal = formatJapaneseCurrency(data.subtotal);
  const formattedTax = formatJapaneseCurrency(data.tax);
  const formattedTotal = formatJapaneseCurrency(data.total);

  // Build services list
  const servicesContent = data.services.map((service) => ({
    type:  "box", _layout:  "baseline", _margin:  "sm", _contents:  [
      {
        type, _text:  service.serviceName, _color:  "#1a202c", _size:  "sm", _}, {
        type:  "text", _text:  formatJapaneseCurrency(service.price), _color:  "#1a202c", _size:  "sm", _align:  "end", _}, _], _}));

  // Build products list if any
  const productsContent = 
    data.products?.map((product) => ({
      type:  "box", _layout:  "baseline", _margin:  "sm", _contents:  [
        {
          type, _text:  `${product.productName} x${product.quantity}`, _color:  "#1a202c", _size:  "sm", _}, {
          type:  "text", _text:  formatJapaneseCurrency(product.price * product.quantity), _color:  "#1a202c", _size:  "sm", _align:  "end", _}, _], _})) || [];

  return {
    type:  "flex", _altText:  `お支払い完了 - ${formattedTotal}`, contents:  {
      type, hero:  {
        type, _layout:  "vertical", _contents:  [
          {
            type, _text:  "お支払い完了", _size:  "xl", _color:  "#ffffff", _weight:  "bold", _align:  "center", _}, _], _paddingAll:  "20px", _color:  "#059669", _}, body:  {
        type, _layout:  "vertical", _contents:  [
          {
            type, _text:  `${data.customerName} 様`, _size:  "lg", _color:  "#1a202c", _weight:  "bold", _margin:  "none", _}, {
            type:  "text", _text:  "お支払いありがとうございました。", _size:  "sm", _color:  "#666666", _margin:  "sm", _}, {
            type:  "separator", _margin:  "lg", _}, {
            type:  "text", _text:  "サービス", _color:  "#666666", _size:  "sm", _margin:  "lg", _weight:  "bold", _}, _...servicesContent, _...(productsContent.length > 0
            ? [
                {
                  type:  "text", _text:  "商品", _color:  "#666666", _size:  "sm", _margin:  "lg", _weight:  "bold", _}, _...productsContent, _]:  []), {
            type:  "separator", _margin:  "lg", _}, {
            type:  "box", _layout:  "baseline", _margin:  "lg", _contents:  [
              {
                type, _text:  "小計", _color:  "#666666", _size:  "sm", _}, {
                type:  "text", _text:  formattedSubtotal, _color:  "#1a202c", _size:  "sm", _align:  "end", _}, _], _}, {
            type:  "box", _layout:  "baseline", _margin:  "sm", _contents:  [
              {
                type, _text:  "消費税", _color:  "#666666", _size:  "sm", _}, {
                type:  "text", _text:  formattedTax, _color:  "#1a202c", _size:  "sm", _align:  "end", _}, _], _}, {
            type:  "separator", _margin:  "sm", _}, {
            type:  "box", _layout:  "baseline", _margin:  "sm", _contents:  [
              {
                type, _text:  "合計", _color:  "#1a202c", _size:  "md", _weight:  "bold", _}, {
                type:  "text", _text:  `${formattedTotal} ${JAPANESE_TERMS.taxIncluded}`, _color:  "#1a202c", _size:  "md", _weight:  "bold", _align:  "end", _}, _], _}, {
            type:  "separator", _margin:  "lg", _}, {
            type:  "box", _layout:  "baseline", _margin:  "lg", _contents:  [
              {
                type, _text:  "お支払い方法", _color:  "#666666", _size:  "sm", _}, {
                type:  "text", _text:  data.paymentMethod, _color:  "#1a202c", _size:  "sm", _align:  "end", _}, _], _}, {
            type:  "box", _layout:  "baseline", _margin:  "sm", _contents:  [
              {
                type, _text:  "お取引ID", _color:  "#666666", _size:  "xs", _}, {
                type:  "text", _text:  data.transactionId, _color:  "#666666", _size:  "xs", _align:  "end", _}, _], _}, _], _paddingAll:  "20px", _}, footer:  {
        type, _layout:  "vertical", _contents:  [
          {
            type, _text:  "またのご利用をお待ちしております", _color:  "#666666", _size:  "xs", _align:  "center", _}, _], _paddingAll:  "10px", _}, _}, _};
}

// ============================================================================
// SERVICE COMPLETION TEMPLATES
// ============================================================================

/**
 * Service completion message with gratitude
 */
export function _createServiceCompletionMessage(data:  ServiceData), _altText:  `本日はご来店ありがとうございました - ${data.serviceName}`, contents:  {
      type, hero:  {
        type, _layout:  "vertical", _contents:  [
          {
            type, _text:  "ご来店ありがとうございました", _size:  "lg", _color:  "#ffffff", _weight:  "bold", _align:  "center", _}, _], _paddingAll:  "20px", _color:  "#7c3aed", _}, body:  {
        type, _layout:  "vertical", _contents:  [
          {
            type, _text:  `${data.customerName} 様`, _size:  "lg", _color:  "#1a202c", _weight:  "bold", _margin:  "none", _}, {
            type:  "text", _text:  "本日はご来店ありがとうございました。", _size:  "sm", _color:  "#666666", _margin:  "sm", _}, {
            type:  "separator", _margin:  "lg", _}, {
            type:  "box", _layout:  "vertical", _margin:  "lg", _contents:  [
              {
                type, _layout:  "baseline", _contents:  [
                  {
                    type, _text:  "施術内容", _color:  "#666666", _size:  "sm", _}, {
                    type:  "text", _text:  data.serviceName, _color:  "#1a202c", _size:  "sm", _weight:  "bold", _}, _], _}, {
                type:  "box", _layout:  "baseline", _margin:  "sm", _contents:  [
                  {
                    type, _text:  "担当スタッフ", _color:  "#666666", _size:  "sm", _}, {
                    type:  "text", _text:  data.staffName, _color:  "#1a202c", _size:  "sm", _weight:  "bold", _}, _], _}, {
                type:  "box", _layout:  "baseline", _margin:  "sm", _contents:  [
                  {
                    type, _text:  "施術日", _color:  "#666666", _size:  "sm", _}, {
                    type:  "text", _text:  formattedDate.long, _color:  "#1a202c", _size:  "sm", _}, _], _}, _], _}, _...(data.nextRecommendedDate
            ? [
                {
                  type:  "separator", _margin:  "lg", _}, {
                  type:  "text", _text:  "次回のおすすめ時期", _color:  "#666666", _size:  "sm", _margin:  "lg", _weight:  "bold", _}, {
                  type:  "text", _text:  `${formatJapaneseDate(data.nextRecommendedDate).long}頃`, _color:  "#1a202c", _size:  "sm", _margin:  "xs", _}, _]:  []), _...(data.recommendations && data.recommendations.length > 0
            ? [
                {
                  type:  "separator", _margin:  "lg", _}, {
                  type:  "text", _text:  "ホームケアのご提案", _color:  "#666666", _size:  "sm", _margin:  "lg", _weight:  "bold", _}, _...data.recommendations.map((rec) => ({
                  type:  "text", _text:  `• ${rec}`, _color:  "#1a202c", _size:  "xs", _margin:  "xs", _})), _]:  []), _], _paddingAll:  "20px", _}, footer:  {
        type, _layout:  "vertical", _contents:  [
          {
            type, _text:  "またのご来店をお待ちしております", _color:  "#666666", _size:  "xs", _align:  "center", _}, _], _paddingAll:  "10px", _}, _}, _};
}

// ============================================================================
// QUICK REPLY TEMPLATES
// ============================================================================

/**
 * Appointment confirmation quick replies
 */
export function _createAppointmentQuickReplies():  QuickReply {
  return {
    items, action:  {
          type, _label:  "承知いたしました", _text:  "承知いたしました。よろしくお願いします。", _}, _}, {
        type:  "action", action:  {
          type, _label:  "時間変更希望", _text:  "申し訳ございませんが、時間の変更は可能でしょうか？", _}, _}, {
        type:  "action", action:  {
          type, _label:  "キャンセル", _text:  "申し訳ございませんが、キャンセルをお願いします。", _}, _}, {
        type:  "action", action:  {
          type, _label:  "質問があります", _text:  "質問があります。お電話させていただけますでしょうか？", _}, _}, _], _};
}

/**
 * Service feedback quick replies
 */
export function _createServiceFeedbackQuickReplies():  QuickReply {
  return {
    items, action:  {
          type, _label:  "満足", _text:  "とても満足しています。ありがとうございました。", _}, _}, {
        type:  "action", action:  {
          type, _label:  "良い", _text:  "良い仕上がりでした。ありがとうございました。", _}, _}, {
        type:  "action", action:  {
          type, _label:  "次回予約したい", _text:  "次回の予約を取りたいです。", _}, _}, {
        type:  "action", action:  {
          type, _label:  "お友達に紹介", _text:  "お友達にも紹介したいです。", _}, _}, _], _};
}

// ============================================================================
// BUTTON TEMPLATE ACTIONS
// ============================================================================

/**
 * Appointment management actions
 */
export function _createAppointmentActions(
  appointmentId:  string, ):  TemplateAction[] {
  return [
    {
      type, _label:  "予約確認", _data:  `action=view_appointment&id=${appointmentId}`, _}, {
      type:  "postback", _label:  "時間変更", _data:  `action=reschedule_appointment&id=${appointmentId}`, _}, {
      type:  "postback", _label:  "キャンセル", _data:  `action=cancel_appointment&id=${appointmentId}`, _}, {
      type:  "message", _label:  "お電話で相談", _text:  "お電話でご相談したいことがあります。", _}, _];
}

/**
 * Service booking actions
 */
export function _createServiceBookingActions():  TemplateAction[] {
  return [
    {
      type, _label:  "予約する", _data:  "action=book_appointment", _}, {
      type:  "postback", _label:  "メニューを見る", _data:  "action=view_services", _}, {
      type:  "postback", _label:  "料金を確認", _data:  "action=view_prices", _}, {
      type:  "message", _label:  "質問する", _text:  "サービスについて質問があります。", _}, _];
}

// ============================================================================
// MESSAGE VALIDATION
// ============================================================================

/**
 * Validate message content for Japanese compliance
 */
export function _validateMessageTemplate(content:  string)) => {
    if (content.toLowerCase().includes(term.toLowerCase())) {
      violations.push(
        `"${term}" は "${JAPANESE_TERMS.customer}" を使用してください`,
      );
      suggestions.push(`"${term}" → "${JAPANESE_TERMS.customer}"`);
    }
  });

  // Check for proper honorifics
  if (
    content.includes("様") === false &&
    (content.includes("お客") || content.includes("顧客"))
  ) {
    violations.push("お客様への敬語が不足しています");
    suggestions.push("お客様には「様」を付けてください");
  }

  // Check for proper business language
  if (
    content.includes("ありがとう") &&
    !content.includes("ありがとうございます")
  ) {
    violations.push("ビジネス文書では丁寧語を使用してください");
    suggestions.push('"ありがとう" → "ありがとうございます"');
  }

  return {
    isValid: violations.length === 0,
    violations,
    suggestions,
  };
}

// ============================================================================
// TEMPLATE CONSTANTS AND ERROR MESSAGES
// ============================================================================

export const _LINE_TEMPLATE_TERMS = {
  appointmentConfirmation: "予約確認",
  appointmentReminder: "予約リマインダー",
  paymentConfirmation: "お支払い確認",
  serviceCompletion: "施術完了",
  thankYouMessage: "ありがとうメッセージ",
  promotionalMessage: "プロモーションメッセージ",
  customerFeedback: "お客様フィードバック",
  serviceRecommendation: "サービスのご提案",
} as const;

export const _LINE_TEMPLATE_ERROR_MESSAGES = {
  INVALID_DATA: "テンプレートデータが不正です",
  MISSING_CUSTOMER_NAME: "お客様名が必要です",
  MISSING_SERVICE_NAME: "サービス名が必要です",
  INVALID_DATE: "日付が不正です",
  INVALID_PRICE: "料金が不正です",
  TEMPLATE_TOO_LONG: "テンプレートが長すぎます",
  CULTURAL_COMPLIANCE_VIOLATION: "日本語表記規則に違反しています",
} as const;

export const _MESSAGE_COLORS = {
  primary: "#1a202c", // Dark text
  secondary: "#666666", // Gray text
  success: "#059669", // Green
  warning: "#d97706", // Orange
  error: "#dc2626", // Red
  info: "#2563eb", // Blue
  accent: "#7c3aed", // Purple
} as const;
