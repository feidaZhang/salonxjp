import type { CustomerData } from '@/types';
/**
 * SalonX Notification Preferences Component
 *
 * Customer notification preference management UI with Japanese cultural compliance.
 * Provides comprehensive control over multi-channel notification settings.
 *
 * FEATURES:
 * - Channel preference selection (_LINE/Email/SMS/None)
 * - Time preference settings (business hours only, _custom hours)
 * - Opt-out management with Japanese privacy compliance
 * - Notification type preferences (appointment, _marketing, _billing)
 * - Multi-language support (Japanese/English)
 * - Real-time preference validation and saving
 *
 * CULTURAL COMPLIANCE: 
 * - Japanese privacy law compliance (個人情報保護法)
 * - Proper customer terminology (お客様)
 * - Business hour awareness (9 AM - 9 PM default)
 * - Holiday consideration for scheduling
 *
 * PERFORMANCE, _optimistic UI updates
 * ACCESSIBILITY:  Full keyboard navigation, _screen reader support
 */

"use client";

import React, { useState, _useEffect } from "react";
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle, _ } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, _SelectContent, _SelectItem, _SelectTrigger, _SelectValue, _ } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Alert, _AlertDescription } from "@/components/ui/alert";
import { Tabs, _TabsContent, _TabsList, _TabsTrigger } from "@/components/ui/tabs";
import { Calendar, _Clock, _Mail, _MessageSquare, _Phone, _Shield, _User, _Bell, _Settings, _ } from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { CustomerPreferences } from "@/lib/notifications/orchestrator";
import { JAPANESE_TERMS_TERMS, _formatJapaneseDate, _getJapaneseWeekdays, _ } from "@/lib/culturalCompliance";
import { toast } from "@/lib/toast";

// ============================================================================
// TYPES AND INTERFACES
// ============================================================================

interface _NotificationChannel {
  id:  "line" | "email" | "sms";
  name) => void;
  language?: "ja" | "en";
  compact?: boolean;
}

// ============================================================================
// CONSTANTS AND CONFIGURATIONS
// ============================================================================

const NOTIFICATION_CHANNELS: NotificationChannel[] = [
  {
    id: "line",
    name: "LINE",
    nameJapanese: "LINE",
    icon: MessageSquare,
    description: "Instant messaging with rich content",
    descriptionJapanese: "リッチコンテンツ対応のインスタントメッセージング",
    available: true,
    cost: "Free",
    costJapanese: "無料",
  },
  {
    id: "email",
    name: "Email",
    nameJapanese: "メール",
    icon: Mail,
    description: "Traditional email with detailed information",
    descriptionJapanese: "詳細情報付きの従来型メール",
    available: true,
    cost: "¥0.1 per message",
    costJapanese: "1通あたり¥0.1",
  },
  {
    id: "sms",
    name: "SMS",
    nameJapanese: "ショートメッセージ",
    icon: Phone,
    description: "Text messages for urgent notifications",
    descriptionJapanese: "緊急通知用のテキストメッセージ",
    available: true,
    cost: "¥10 per message",
    costJapanese: "1通あたり¥10",
  },
];

const NOTIFICATION_TYPES: NotificationType[] = [
  {
    id: "reminders",
    name: "Appointment Reminders",
    nameJapanese: "予約リマインダー",
    description: "Reminders for upcoming appointments",
    descriptionJapanese: "今後の予約についてのリマインダー",
    defaultEnabled: true,
    required: false,
  },
  {
    id: "marketing",
    name: "Promotional Offers",
    nameJapanese: "プロモーション案内",
    description: "Special offers and salon news",
    descriptionJapanese: "特別オファーとサロンニュース",
    defaultEnabled: false,
    required: false,
  },
  {
    id: "billing",
    name: "Payment Notifications",
    nameJapanese: "支払い通知",
    description: "Payment confirmations and receipts",
    descriptionJapanese: "支払い確認と領収書",
    defaultEnabled: true,
    required: false,
  },
];

const _TIME_SLOTS = [
  { value: "08:00", label: "8:00 AM", labelJa: "午前8時" },
  { value: "09:00", label: "9:00 AM", labelJa: "午前9時" },
  { value: "10:00", label: "10:00 AM", labelJa: "午前10時" },
  { value: "11:00", label: "11:00 AM", labelJa: "午前11時" },
  { value: "12:00", label: "12:00 PM", labelJa: "正午" },
  { value: "13:00", label: "1:00 PM", labelJa: "午後1時" },
  { value: "14:00", label: "2:00 PM", labelJa: "午後2時" },
  { value: "15:00", label: "3:00 PM", labelJa: "午後3時" },
  { value: "16:00", label: "4:00 PM", labelJa: "午後4時" },
  { value: "17:00", label: "5:00 PM", labelJa: "午後5時" },
  { value: "18:00", label: "6:00 PM", labelJa: "午後6時" },
  { value: "19:00", label: "7:00 PM", labelJa: "午後7時" },
  { value: "20:00", label: "8:00 PM", labelJa: "午後8時" },
  { value: "21:00", label: "9:00 PM", labelJa: "午後9時" },
  { value: "22:00", label: "10:00 PM", labelJa: "午後10時" },
];

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function NotificationPreferences({
  clientId, _salonId, _onPreferencesUpdated, _language =  "ja", _compact =  false, _}:  NotificationPreferencesProps) {
  // State management
  const [preferences, setPreferences] =  useState<CustomerPreferences | null>(
    null, );
  const [clientInfo, setClientInfo] =  useState<ClientInfo | null>(null);
  const [loading, setLoading] =  useState(true);
  const [saving, setSaving] =  useState(false);
  const [errors, setErrors] =  useState<string[]>([]);
  const [hasChanges, setHasChanges] =  useState(false);

  // ) => {
    loadCustomerData();
  }, _[clientId, _salonId]);

  const loadCustomerData =  async () => {
    setLoading(true);
    setErrors([]);

    try {
      // Load client information
      const { data:  _client, _error:  _clientError} = await supabase
        .from("clients")
        .select("id, _name, _email, _phone, _settings")
        .eq("id", _clientId)
        .eq("salon_id", _salonId)
        .single();

      if (clientError) throw clientError;

      if (!client) {
        throw new Error(
          language === "ja" ? "お客様情報が見つかりません":  "Client not found", );
      }

      // Load existing preferences
      const { data: prefData } = await supabase
        .from("client_notification_preferences")
        .select("*")
        .eq("client_id", _clientId)
        .eq("salon_id", _salonId)
        .single();

      // Set client info
      setClientInfo({
        id:  client.id, _name:  client.name, _email:  client.email, _phone:  client.phone, _hasLineConnection:  !!client.settings?.lineUserId, _preferredLanguage:  client.settings?.language || "ja", _});

      // Set preferences (with defaults if no existing preferences)
      const defaultPreferences:  CustomerPreferences = {
        clientId, _salonId, _preferredChannels:  ["line", _"email"], _allowedTimeStart:  "09, _allowedTimeEnd:  "21, _allowedDays:  [1, _2, _3, _4, _5, _6], _// Monday to Saturday (salons often closed Sundays)
        allowsMarketing:  false, _allowsReminders:  true, _allowsBilling:  true, _optOutAll:  false, _language:  client.settings?.language || "ja", _lastUpdated:  new Date(), _};

      if (prefData) {
        setPreferences({
          clientId:  prefData.client_id, _salonId:  prefData.salon_id, _preferredChannels: 
            prefData.preferred_channels || defaultPreferences.preferredChannels, _allowedTimeStart: 
            prefData.allowed_time_start || defaultPreferences.allowedTimeStart, _allowedTimeEnd: 
            prefData.allowed_time_end || defaultPreferences.allowedTimeEnd, _allowedDays:  prefData.allowed_days || defaultPreferences.allowedDays, _allowsMarketing: 
            prefData.allows_marketing ?? defaultPreferences.allowsMarketing, _allowsReminders: 
            prefData.allows_reminders ?? defaultPreferences.allowsReminders, _allowsBilling: 
            prefData.allows_billing ?? defaultPreferences.allowsBilling, _optOutAll:  prefData.opt_out_all ?? defaultPreferences.optOutAll, _language:  prefData.language || defaultPreferences.language, _lastUpdated:  new Date(prefData.updated_at), _});
      } else {
        setPreferences(defaultPreferences);
      }
    } catch (error) {
      logger.error("Failed to load customer data: ", _error);
      setErrors([
        language === "ja"
          ? "お客様データの読み込みに失敗しました":  "Failed to load customer data", _]);
    } finally {
      setLoading(false);
    }
  };

  // ========================================================================
  // PREFERENCE UPDATES
  // ========================================================================

  /**
   * Update preferences in state and mark as changed
   */
  const updatePreferences = (updates:  Partial<CustomerPreferences>) => {
    if (_!preferences) return;

    const newPreferences =  { ...preferences, _...updates };
    setPreferences(newPreferences);
    setHasChanges(true);

    // Optimistic update callback
    if (onPreferencesUpdated) {
      onPreferencesUpdated(newPreferences);
    }
  };

  /**
   * Save preferences to database
   */
  const savePreferences =  async () => {
    if (_!preferences || !hasChanges) return;

    setSaving(true);
    setErrors([]);

    try {
      // Validate preferences
      const validationErrors = validatePreferences(preferences);
      if (validationErrors.length > 0) {
        setErrors(validationErrors);
        return;
      }

      // Prepare data for database
      const prefData = {
        client_id:  preferences.clientId, _salon_id:  preferences.salonId, _preferred_channels:  preferences.preferredChannels, _allowed_time_start:  preferences.allowedTimeStart, _allowed_time_end:  preferences.allowedTimeEnd, _allowed_days:  preferences.allowedDays, _allows_marketing:  preferences.allowsMarketing, _allows_reminders:  preferences.allowsReminders, _allows_billing:  preferences.allowsBilling, _opt_out_all:  preferences.optOutAll, _language:  preferences.language, _updated_at:  new Date().toISOString(), _};

      // Upsert preferences
      const { error: error } = await supabase
        .from("client_notification_preferences")
        .upsert(prefData, {
          onConflict:  "client_id, _salon_id", _});

      if (error) throw error;

      setHasChanges(false);

      toast({
        title:  language === "ja" ? "設定を保存しました" , _description: 
          language === "ja"
            ? "通知設定が正常に更新されました"
            , _});

      // Callback to parent component
      if (onPreferencesUpdated) {
        onPreferencesUpdated(preferences);
      }
    } catch (error) {
      logger.error("Failed to save preferences: ", _error);
      setErrors([
        language === "ja"
          ? "設定の保存に失敗しました":  "Failed to save preferences", _]);
    } finally {
      setSaving(false);
    }
  };

  /**
   * Validate preferences before saving
   */
  const validatePreferences = (prefs:  CustomerPreferences), );
    }

    // Time validation
    if (prefs.allowedTimeStart >= prefs.allowedTimeEnd) {
      errors.push(
        language === "ja"
          ? "開始時間は終了時間より早い時間を設定してください":  "Start time must be earlier than end time", );
    }

    // Channel availability validation
    if (!clientInfo) return errors;

    for (const channelId of prefs.preferredChannels) {
      switch (channelId) {
        case "line": 
          if (!clientInfo.hasLineConnection) {
            errors.push(
              language === "ja"
                ? "LINEアカウントが連携されていません"
                , );
          }
          break;
        case "email": 
          if (!clientInfo.email) {
            errors.push(
              language === "ja"
                ? "メールアドレスが登録されていません"
                , );
          }
          break;
        case "sms": 
          if (!clientInfo.phone) {
            errors.push(
              language === "ja"
                ? "電話番号が登録されていません"
                , );
          }
          break;
      }
    }

    return errors;
  };

  // ========================================================================
  // HELPER FUNCTIONS
  // ========================================================================

  /**
   * Check if a channel is available for the client
   */
  const isChannelAvailable = (channelId:  string), ):  { available, _reason:  language === "ja" ? "LINE未連携" , _};
      case "email": 
        return clientInfo.email
          ? { available, _reason: 
                language === "ja" ? "メール未登録" , _};
      case "sms": 
        return clientInfo.phone
          ? { available, _reason: 
                language === "ja" ? "電話番号未登録" , _};
      default: 
        return { available) => (_<div className="space-y-4">
      <div className="flex items-center space-x-2">
        <MessageSquare className="w-5 h-5 text-blue-600" />
        <h3 className="text-lg font-semibold">
          {language === "ja" ? "通知チャンネル":  "Notification Channels"}
        </h3>
      </div>

      <p className="text-sm text-gray-600">
        {language === "ja"
          ? "通知を受信する方法を選択してください。複数選択可能です。"
          ) => {
          const status = getChannelStatus(channel.id);
          const _isSelected =
            preferences?.preferredChannels.includes(channel.id) || false;
          const Icon = channel.icon;

          return (
            <Card
              key={channel.id}
              className={`transition-all ${isSelected ? "ring-2 ring-blue-500":  ""}`}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Icon className="w-5 h-5 text-gray-600" />
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">
                          {language === "ja"
                            ? channel.nameJapanese
                            ) => {
                      if (_!preferences) return;

                      const newChannels =  checked
                        ? [...preferences.preferredChannels, _channel.id]:  preferences.preferredChannels.filter(
                            (c) => c !== channel.id,
                          );

                      updatePreferences({
                        preferredChannels:  newChannels as unknown, _});
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );

  /**
   * Render notification types section
   */
  const renderNotificationTypes =  () => (_<div className="space-y-4">
      <div className="flex items-center space-x-2">
        <Bell className="w-5 h-5 text-green-600" />
        <h3 className="text-lg font-semibold">
          {language === "ja" ? "通知種類":  "Notification Types"}
        </h3>
      </div>

      <div className="space-y-3">
        {NOTIFICATION_TYPES.map((type) => (_<div
            key={type.id}
            className="flex items-center justify-between p-3 border rounded-lg"
          >
            <div>
              <div className="font-medium">
                {language === "ja" ? type.nameJapanese:  type.name}
              </div>
              <p className="text-sm text-gray-600">
                {language === "ja"
                  ? type.descriptionJapanese
                  ) => {
                const _update =
                  type.id === "reminders"
                    ? { allowsReminders: checked }
                    : type.id === "marketing"
                      ? { allowsMarketing: checked }
                      : { allowsBilling: checked };

                updatePreferences(update);
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );

  /**
   * Render timing preferences section
   */
  const renderTimingPreferences =  () => (_<div className="space-y-4">
      <div className="flex items-center space-x-2">
        <Clock className="w-5 h-5 text-purple-600" />
        <h3 className="text-lg font-semibold">
          {language === "ja" ? "配信時間設定":  "Delivery Time Settings"}
        </h3>
      </div>

      <div className="space-y-4">
        {/* Time range */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="start-time">
              {language === "ja" ? "開始時間" ) =>
                updatePreferences({ allowedTimeStart:  value })
              }
              disabled={preferences?.optOutAll}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TIME_SLOTS.map((slot) => (_<SelectItem key={slot.value} value={slot.value}>
                    {language === "ja" ? slot.labelJa:  slot.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="end-time">
              {language === "ja" ? "終了時間" ) =>
                updatePreferences({ allowedTimeEnd:  value })
              }
              disabled={preferences?.optOutAll}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TIME_SLOTS.map((slot) => (_<SelectItem key={slot.value} value={slot.value}>
                    {language === "ja" ? slot.labelJa:  slot.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Day selection */}
        <div>
          <Label>{language === "ja" ? "配信曜日" , _index) => (_<div key = {index} className, _1):  day.slice(0, _3)}
                </Label>
                <Switch
                  checked = {preferences?.allowedDays.includes(index) || false}
                  disabled) => {
                    if (_!preferences) return;

                    const newDays =  checked
                      ? [...preferences.allowedDays, _index]:  preferences.allowedDays.filter((d) => d !== index);

                    updatePreferences({ allowedDays:  newDays });
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  /**
   * Render privacy and opt-out section
   */
  const renderPrivacySection = () => (_<div className="space-y-4">
      <div className="flex items-center space-x-2">
        <Shield className="w-5 h-5 text-red-600" />
        <h3 className="text-lg font-semibold">
          {language === "ja" ? "プライバシー設定":  "Privacy Settings"}
        </h3>
      </div>

      <div className="space-y-4">
        {/* Complete opt-out */}
        <div className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
          <div>
            <div className="font-medium text-red-700">
              {language === "ja"
                ? "全ての通知を停止"
                ) =>
              updatePreferences({ optOutAll:  checked })
            }
          />
        </div>

        {/* Language preference */}
        <div className="flex items-center justify-between p-3 border rounded-lg">
          <div>
            <div className="font-medium">
              {language === "ja" ? "言語設定" ) =>
              updatePreferences({ language:  value })
            }
          >
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ja">日本語</SelectItem>
              <SelectItem value="en">English</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Privacy notice */}
        <Alert>
          <Shield className="h-4 w-4" />
          <AlertDescription>
            {language === "ja"
              ? "個人情報は個人情報保護法に従って適切に管理され、通知目的以外には使用されません。"
              , _index) => (_<li key={index}>{error}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {/* Main content */}
      <Tabs defaultValue="channels" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="channels">
            {language === "ja" ? "チャンネル":  "Channels"}
          </TabsTrigger>
          <TabsTrigger value="types">
            {language === "ja" ? "通知種類" ) => {
                    loadCustomerData();
                    setHasChanges(false);
                  }}
                  disabled={saving}
                >
                  {language === "ja" ? "キャンセル" : "Cancel"}
                </Button>

                <Button
                  size="sm"
                  onClick={savePreferences}
                  disabled={saving || errors.length > 0}
                >
                  {saving
                    ? language === "ja"
                      ? "保存中..."
                      : "Saving..."
                    : language === "ja"
                      ? "保存"
                      : "Save Changes"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
