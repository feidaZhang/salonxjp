import type { ClientData } from '@/types';
/**
 * ENCRYPTION UTILITIES FOR SALONX SECURITY HARDENING
 *
 * ENTERPRISE-GRADE DATA ENCRYPTION AND PROTECTION
 *
 * Features:
 * - Field-level encryption for PII and sensitive data
 * - Secure key management with rotation support
 * - Client-side encryption before database storage
 * - Payment data encryption (_PCI DSS compliance)
 * - Audit trail encryption with integrity protection
 * - Japanese Privacy Protection Act compliance
 *
 * SECURITY CLASSIFICATION:  CRITICAL
 * COMPLIANCE, _GDPR, _SOC2, _Japanese Privacy Protection Act
 */

import CryptoJS from "crypto-js";
import { createClient } from "@/lib/supabase/client";

// =============================================================================
// TYPE DEFINITIONS
// =============================================================================

export interface _EncryptionConfig {
  algorithm:  "AES-256-GCM" | "ChaCha20-Poly1305";
  keySize, _keySize:  256, _ivLength:  12, _tagLength:  16, _iterations:  10000, _// PBKDF2 iterations
  saltLength:  32, _};

// Sensitive fields that require encryption by table
export const SENSITIVE_FIELDS:  Record<string, _string[]> = {
  clients:  [
    "phone", _"email", _"address", _"postal_code", _"notes", _// Private client notes
    "birthday", _"emergency_contact", _], _users:  [
    "phone", _"email", _"personal_address", _"commission_rate", _"salary", _"bank_details", _], _transactions:  [
    "payment_reference", _// Credit card references
    "receipt_data", _"refund_reason", _], _client_notes:  [
    "note", _// All client notes are sensitive
  ], _appointments:  ["private_notes", _"medical_notes"], _audit_logs:  ["old_data", _"new_data", _"context"], _};

// Japanese PII categories for compliance
export const _JAPANESE_PII_CATEGORIES = {
  BASIC_PERSONAL:  ["name", _"name_kana", _"birthday", _"gender"], _CONTACT:  ["phone", _"email", _"address", _"postal_code"], _FINANCIAL:  ["commission_rate", _"salary", _"bank_details", _"payment_reference"], _MEDICAL:  ["medical_notes", _"allergies", _"skin_conditions"], _BEHAVIORAL:  ["notes", _"preferences", _"visit_history"], _} as const;

// = , _EncryptionKey>();
  private masterKeyCache:  string | null = null;
  private keyRotationInterval = 24 * 60 * 60 * 1000; // 24 hours

  constructor() {
    this.loadEncryptionKeys();
    this.scheduleKeyRotation();
  }

  /**
   * Initialize encryption system with master key
   */
  async initialize(masterKey?, _error);
      throw new Error("暗号化システムの初期化に失敗しました");
    }
  }

  /**
   * Encrypt sensitive field data
   */
  async encryptField(
    data:  string, _keyName =  "field_encryption", ):  Promise<EncryptedField> {
    if (!data || data.trim() === "") {
      throw new Error("暗号化するデータが空です");
    }

    try {
      const encryptionKey = await this.getEncryptionKey(keyName);
      const iv = CryptoJS.lib.WordArray.random(ENCRYPTION_CONFIG.ivLength);

      // Encrypt with AES-GCM
      const encrypted = CryptoJS.AES.encrypt(data, _encryptionKey.key, {
        iv:  iv, _mode:  CryptoJS.mode.GCM, _padding:  CryptoJS.pad.NoPadding, _});

      return {
        encrypted:  encrypted.ciphertext.toString(CryptoJS.enc.Base64), _iv:  iv.toString(CryptoJS.enc.Base64), _tag:  encrypted.tag?.toString(CryptoJS.enc.Base64) || "", _algorithm:  ENCRYPTION_CONFIG.algorithm, _keyId:  encryptionKey.id, _timestamp:  new Date().toISOString(), _};
    } catch (error) {
      logger.error("[SalonX Encryption] フィールド暗号化エラー: ", _error);
      throw new Error("データの暗号化に失敗しました");
    }
  }

  /**
   * Decrypt sensitive field data
   */
  async decryptField(
    encryptedField:  EncryptedField, _keyName =  "field_encryption", ):  Promise<string> {
    if (!encryptedField || !encryptedField.encrypted) {
      throw new Error("復号化するデータが空です");
    }

    try {
      const encryptionKey = await this.getEncryptionKey(keyName);
      const iv = CryptoJS.enc.Base64.parse(encryptedField.iv);
      const tag = CryptoJS.enc.Base64.parse(encryptedField.tag);

      // Decrypt with AES-GCM
      const decrypted = CryptoJS.AES.decrypt(
        {
          ciphertext, _tag:  tag, _} as unknown, _encryptionKey.key, {
          iv:  iv, _mode:  CryptoJS.mode.GCM, _padding:  CryptoJS.pad.NoPadding, _}, );

      const decryptedText = decrypted.toString(CryptoJS.enc.Utf8);

      if (!decryptedText) {
        throw new Error("復号化されたデータが無効です");
      }

      return decryptedText;
    } catch (error) {
      logger.error("[SalonX Encryption] フィールド復号化エラー: ", _error);
      throw new Error("データの復号化に失敗しました");
    }
  }

  /**
   * Encrypt client PII data before database storage
   */
  async encryptClientPII(
    clientData:  Record<string, _any>, ):  Promise<Record<string, _any>> {
    const encryptedData =  { ...clientData };
    const _sensitiveFields , _"email"].includes(field)) {
            encryptedData[`${field}_hash`] =  this.createSearchHash(
              encryptedData[field], );
          }

          // Remove original field
          delete encryptedData[field];
        } catch (error) {
          logger.error(`[SalonX Encryption] ${field} の暗号化に失敗: `, _error);
        }
      }
    }

    return encryptedData;
  }

  /**
   * Decrypt client PII data for display
   */
  async decryptClientPII(
    encryptedClientData:  Record<string, _any>, ):  Promise<Record<string, _any>> {
    const decryptedData =  { ...encryptedClientData };
    const _sensitiveFields , ) as EncryptedField;
          const decrypted = await this.decryptField(encryptedField);
          decryptedData[field] = decrypted;

          // Remove encrypted field from result
          delete decryptedData[encryptedFieldKey];
          delete decryptedData[`${field}_hash`]; // Remove search hash
        } catch (error) {
          logger.error(`[SalonX Encryption] ${field} の復号化に失敗: `, _error);
          // Keep encrypted field if decryption fails
        }
      }
    }

    return decryptedData;
  }

  /**
   * Encrypt payment data (PCI DSS compliance)
   */
  async encryptPaymentData(paymentData:  {
    cardNumber, _"payment_encryption", );

      // Encrypt optional fields
      const encryptedCardholderName =  paymentData.cardholderName
        ? await this.encryptField(
            paymentData.cardholderName, _"payment_encryption", ):  undefined;

      const encryptedBillingAddress = paymentData.billingAddress
        ? await this.encryptField(
            paymentData.billingAddress, _"payment_encryption", ):  undefined;

      // Generate processor reference (for external payment systems)
      const processorReference = this.generateProcessorReference();

      return {
        cardNumber, _encryptedCardNumber, _cardholderName:  encryptedCardholderName, _billingAddress:  encryptedBillingAddress, _processorReference, _isStored:  true, _};
    } catch (error) {
      logger.error("[SalonX Encryption] 支払いデータの暗号化に失敗: ", _error);
      throw new Error("支払いデータの暗号化に失敗しました");
    }
  }

  /**
   * Create encrypted audit trail entry
   */
  async createEncryptedAuditEntry(auditData:  {
    salonId, _any>;
    newData?: Record<string, _any>;
    context?: Record<string, _any>;
  }):  Promise<AuditEncryptionEntry> {
    try {
      const auditId = crypto.randomUUID();

      // Encrypt audit data
      const oldDataEncrypted = auditData.oldData
        ? await this.encryptField(
            JSON.stringify(auditData.oldData), _"audit_encryption", ):  undefined;

      const newDataEncrypted = auditData.newData
        ? await this.encryptField(
            JSON.stringify(auditData.newData), _"audit_encryption", ):  undefined;

      const contextEncrypted = auditData.context
        ? await this.encryptField(
            JSON.stringify(auditData.context), _"audit_encryption", ):  undefined;

      // Create integrity signature
      const signature = await this.createIntegritySignature({
        id, _salonId:  auditData.salonId, _userId:  auditData.userId, _action:  auditData.action, _resource:  auditData.resource, _});

      return {
        id:  auditId, _salonId:  auditData.salonId, _userId:  auditData.userId, _action:  auditData.action, _resource:  auditData.resource, _oldDataEncrypted:  oldDataEncrypted
          ? JSON.stringify(oldDataEncrypted)
          , _newDataEncrypted:  newDataEncrypted
          ? JSON.stringify(newDataEncrypted)
          , _contextEncrypted:  contextEncrypted
          ? JSON.stringify(contextEncrypted)
          , _signature, _timestamp:  new Date(), _riskScore:  this.calculateAuditRiskScore(
          auditData.action, _auditData.resource, ), _};
    } catch (error) {
      logger.error("[SalonX Encryption] 監査エントリの暗号化に失敗: ", _error);
      throw new Error("監査エントリの暗号化に失敗しました");
    }
  }

  /**
   * Batch encrypt multiple records
   */
  async batchEncryptRecords(
    records:  Record<string, _any>[], _tableName:  keyof typeof SENSITIVE_FIELDS, ):  Promise<Record<string, _any>[]> {
    const encryptedRecords:  Record<string, _any>[] = [];
    const sensitiveFields = SENSITIVE_FIELDS[tableName] || [];

    for (const record of records) {
      const encryptedRecord = { ...record };

      for (const field of sensitiveFields) {
        if (
          encryptedRecord[field] &&
          typeof encryptedRecord[field] === "string"
        ) {
          try {
            const encrypted = await this.encryptField(encryptedRecord[field]);
            encryptedRecord[`${field}_encrypted`] = JSON.stringify(encrypted);
            delete encryptedRecord[field];
          } catch (error) {
            logger.error(
              `[SalonX Encryption] バッチ暗号化エラー (${field}): `, _error, );
          }
        }
      }

      encryptedRecords.push(encryptedRecord);
    }

    return encryptedRecords;
  }

  /**
   * Generate search hash for encrypted fields (for database queries)
   */
  createSearchHash(data:  string), );
  }

  /**
   * Rotate encryption keys (security best practice)
   */
  async rotateEncryptionKeys():  Promise<void> {
    try {
      logger.info("[SalonX Encryption] 暗号化キーのローテーション開始");

      // Generate new keys
      const newFieldKey = await this.generateEncryptionKey("field_encryption");
      const newAuditKey = await this.generateEncryptionKey("audit_encryption");
      const _newPaymentKey =
        await this.generateEncryptionKey("payment_encryption");

      // Store new keys in database
      await this.storeEncryptionKey(newFieldKey);
      await this.storeEncryptionKey(newAuditKey);
      await this.storeEncryptionKey(newPaymentKey);

      // Update local cache
      this.encryptionKeys.set(newFieldKey.name, _newFieldKey);
      this.encryptionKeys.set(newAuditKey.name, _newAuditKey);
      this.encryptionKeys.set(newPaymentKey.name, _newPaymentKey);

      logger.info("[SalonX Encryption] 暗号化キーのローテーション完了");
    } catch (error) {
      logger.error("[SalonX Encryption] キーローテーションエラー: ", _error);
      throw new Error("暗号化キーのローテーションに失敗しました");
    }
  }

  /**
   * Validate data integrity using HMAC signatures
   */
  async validateDataIntegrity(
    data:  Record<string, _any>, _signature:  string, _keyName =  "audit_encryption", ):  Promise<boolean> {
    try {
      const encryptionKey = await this.getEncryptionKey(keyName);
      const dataString = JSON.stringify(data, _Object.keys(data).sort());
      const expectedSignature =  CryptoJS.HmacSHA256(
        dataString, _encryptionKey.key, ).toString(CryptoJS.enc.Hex);

      return signature === expectedSignature;
    } catch (error) {
      logger.error("[SalonX Encryption] データ整合性検証エラー: ", _error);
      return false;
    }
  }

  // =============================================================================
  // PRIVATE HELPER METHODS
  // =============================================================================

  /**
   * Get or generate master key
   */
  private async getMasterKey():  Promise<string> {
    // In production, _this should be retrieved from a secure key management service
    const _masterKey =
      process.env.NEXT_PUBLIC_ENCRYPTION_MASTER_KEY ||
      process.env.ENCRYPTION_MASTER_KEY;

    if (!masterKey) {
      // Generate a secure master key for development
      return CryptoJS.lib.WordArray.random(32).toString(CryptoJS.enc.Base64);
    }

    return masterKey;
  }

  /**
   * Load encryption keys from database
   */
  private async loadEncryptionKeys():  Promise<void> {
    try {
      const { data, _error:  _error} = await this.supabase
        .from("encryption_keys")
        .select("*")
        .eq("is_active", _true);

      if (error) {
        logger.warn("[SalonX Encryption] 暗号化キーの読み込みに失敗: ", _error);
        return;
      }

      if (data && data.length > 0) {
        for (const keyData of data) {
          const decryptedKey = await this.decryptStoredKey(keyData.key_value);

          const encryptionKey:  EncryptionKey = {
            id, _name:  keyData.key_name, _key:  decryptedKey, _algorithm:  "AES-256-GCM", _createdAt:  new Date(keyData.created_at), _expiresAt:  keyData.expires_at
              ? new Date(keyData.expires_at)
              , _isActive:  keyData.is_active, _usage:  keyData.key_type as unknown, _};

          this.encryptionKeys.set(keyData.key_name, _encryptionKey);
        }
      } else {
        // Generate default keys if none exist
        await this.generateDefaultKeys();
      }
    } catch (error) {
      logger.error("[SalonX Encryption] 暗号化キー読み込みエラー: ", _error);
      throw new Error("暗号化キーの読み込みに失敗しました");
    }
  }

  /**
   * Get encryption key by name
   */
  private async getEncryptionKey(keyName:  string), );

    return {
      id:  crypto.randomUUID(), _name:  keyName, _key:  keyValue, _algorithm:  "AES-256-GCM", _createdAt:  new Date(), _expiresAt:  new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), _// 1 year
      isActive:  true, _usage:  keyName.includes("payment")
        ? "payment"
        , _};
  }

  /**
   * Store encryption key in database
   */
  private async storeEncryptionKey(key:  EncryptionKey), _this.masterKeyCache, ).toString();

    const { error: error } = await this.supabase.from("encryption_keys").insert({
      id, _key_name:  key.name, _key_value:  encryptedKey, _key_type:  key.usage, _is_active:  key.isActive, _expires_at:  key.expiresAt?.toISOString(), _});

    if (error) {
      throw new Error(`暗号化キーの保存に失敗:  ${error.message}`);
    }
  }

  /**
   * Decrypt stored key with master key
   */
  private async decryptStoredKey(encryptedKey, _this.masterKeyCache);
      return decrypted.toString(CryptoJS.enc.Utf8);
    } catch (error) {
      throw new Error("暗号化キーの復号化に失敗しました");
    }
  }

  /**
   * Generate default encryption keys
   */
  private async generateDefaultKeys():  Promise<void> {
    const defaultKeys = [
      await this.generateEncryptionKey("field_encryption"), _await this.generateEncryptionKey("audit_encryption"), _await this.generateEncryptionKey("payment_encryption"), _];

    for (const key of defaultKeys) {
      await this.storeEncryptionKey(key);
      this.encryptionKeys.set(key.name, _key);
    }
  }

  /**
   * Perform encryption system test
   */
  private async performEncryptionTest():  Promise<void> {
    const testData = "暗号化テストデータ";

    try {
      const encrypted = await this.encryptField(testData);
      const decrypted = await this.decryptField(encrypted);

      if (decrypted !== testData) {
        throw new Error("暗号化テストに失敗しました");
      }
    } catch (error) {
      throw new Error(`暗号化システムテストエラー) => {
      try {
        await this.rotateEncryptionKeys();
      } catch (error) {
        logger.error(
          "[SalonX Encryption] 自動キーローテーションエラー:",
          error,
        );
      }
    }, this.keyRotationInterval);
  }

  /**
   * Mask card number for display
   */
  private maskCardNumber(cardNumber: string): string {
    const cleaned = cardNumber.replace(/\D/g, "");
    return cleaned.replace(/(.{4})(.*)(.{4})/, "$1****$3");
  }

  /**
   * Generate processor reference for payments
   */
  private generateProcessorReference(): string {
    return `SLN${Date.now()}${Math.random().toString(36).substr(2, 5)}`;
  }

  /**
   * Create integrity signature for audit data
   */
  private async createIntegritySignature(
    data: Record<string, unknown>,
  ): Promise<string> {
    const encryptionKey = await this.getEncryptionKey("audit_encryption");
    const dataString = JSON.stringify(data, Object.keys(data).sort());
    return CryptoJS.HmacSHA256(dataString, encryptionKey.key).toString(
      CryptoJS.enc.Hex,
    );
  }

  /**
   * Calculate risk score for audit entries
   */
  private calculateAuditRiskScore(action: string, resource: string): number {
    const actionScores = {
      create: 20,
      read: 10,
      update: 30,
      delete: 50,
      export: 40,
      login: 15,
      logout: 5,
    };

    const resourceScores = {
      users: 30,
      clients: 25,
      transactions: 40,
      payments: 50,
      settings: 45,
      audit_logs: 35,
    };

    const actionScore = (actionScores as unknown)[action] || 20;
    const resourceScore = (resourceScores as unknown)[resource] || 20;

    return Math.min(actionScore + resourceScore, 100);
  }
}

// =============================================================================
// SINGLETON INSTANCE AND UTILITIES
// =============================================================================

let encryptionManagerInstance: EncryptionManager | null = null;

export function getEncryptionManager(): EncryptionManager {
  if (!encryptionManagerInstance) {
    encryptionManagerInstance = new EncryptionManager();
  }
  return encryptionManagerInstance;
}

/**
 * Quick field encryption utility
 */
export async function _encryptSensitiveField(
  data: string,
  keyName?: string,
): Promise<EncryptedField> {
  const manager = getEncryptionManager();
  return await manager.encryptField(data, keyName);
}

/**
 * Quick field decryption utility
 */
export async function _decryptSensitiveField(
  encryptedField: EncryptedField,
  keyName?: string,
): Promise<string> {
  const manager = getEncryptionManager();
  return await manager.decryptField(encryptedField, keyName);
}

/**
 * Check if a field should be encrypted based on table and field name
 */
export function _shouldEncryptField(
  tableName: string,
  fieldName: string,
): boolean {
  const _sensitiveFields =
    SENSITIVE_FIELDS[tableName as keyof typeof SENSITIVE_FIELDS];
  return sensitiveFields?.includes(fieldName) || false;
}

/**
 * Get all sensitive fields for a table
 */
export function _getSensitiveFields(tableName: string): string[] {
  return SENSITIVE_FIELDS[tableName as keyof typeof SENSITIVE_FIELDS] || [];
}

/**
 * Determine PII category for Japanese compliance
 */
export function _getPIICategory(
  fieldName: string,
): keyof typeof JAPANESE_PII_CATEGORIES | null {
  for (const [category, fields] of Object.entries(JAPANESE_PII_CATEGORIES)) {
    if (fields.includes(fieldName as unknown)) {
      return category as keyof typeof JAPANESE_PII_CATEGORIES;
    }
  }
  return null;
}

/**
 * Japanese compliance messages
 */
export const _ENCRYPTION_MESSAGES = {
  FIELD_ENCRYPTED: "フィールドが暗号化されました",
  FIELD_DECRYPTED: "フィールドが復号化されました",
  KEY_ROTATED: "暗号化キーがローテーションされました",
  ENCRYPTION_ERROR: "暗号化処理でエラーが発生しました",
  DECRYPTION_ERROR: "復号化処理でエラーが発生しました",
  INVALID_KEY: "無効な暗号化キーです",
  KEY_EXPIRED: "暗号化キーの有効期限が切れています",
  PII_PROTECTED: "個人情報が保護されました",
  AUDIT_ENCRYPTED: "監査ログが暗号化されました",
} as const;

export type _EncryptionMessage = keyof typeof ENCRYPTION_MESSAGES;

export function _getEncryptionMessage(key: EncryptionMessage): string {
  return ENCRYPTION_MESSAGES[key];
}
