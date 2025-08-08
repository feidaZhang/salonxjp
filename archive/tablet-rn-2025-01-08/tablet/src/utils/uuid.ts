/**
 * UUID Generation Utilities
 * React Native compatible UUID generation
 * 
 * Provides crypto.randomUUID() polyfill for React Native environments
 * that don't have native crypto support.
 */

/**
 * Generate RFC 4122 compliant UUID v4
 * Compatible with React Native and Node.js environments
 */
export function generateUUID(): string {
  // Use crypto.randomUUID if available (Node.js 16+)
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }

  // Fallback implementation for React Native
  let d = new Date().getTime()
  let d2 = (typeof performance !== 'undefined' && performance.now && (performance.now() * 1000)) || 0

  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    let r = Math.random() * 16
    if (d > 0) {
      r = (d + r) % 16 | 0
      d = Math.floor(d / 16)
    } else {
      r = (d2 + r) % 16 | 0
      d2 = Math.floor(d2 / 16)
    }
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16)
  })
}

/**
 * Polyfill crypto.randomUUID for React Native
 * Call this once at app startup to ensure crypto.randomUUID is available globally
 */
export function polyfillCryptoRandomUUID(): void {
  if (typeof global !== 'undefined' && !global.crypto) {
    global.crypto = {} as any
  }
  
  if (typeof crypto !== 'undefined' && !crypto.randomUUID) {
    crypto.randomUUID = generateUUID
  }
  
  // Also add to global for direct access
  if (typeof global !== 'undefined' && global.crypto && !global.crypto.randomUUID) {
    global.crypto.randomUUID = generateUUID
  }
}

/**
 * Safe UUID generation that works in all environments
 * Use this instead of crypto.randomUUID() directly
 */
export const uuid = generateUUID

export default {
  generate: generateUUID,
  polyfill: polyfillCryptoRandomUUID,
  uuid: generateUUID
}