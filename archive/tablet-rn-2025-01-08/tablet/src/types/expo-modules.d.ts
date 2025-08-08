/**
 * Type declarations for Expo modules
 * SalonX Tablet POS - Professional TypeScript Support
 */

declare module 'expo-local-authentication' {
  export interface LocalAuthenticationOptions {
    promptMessage?: string;
    cancelLabel?: string;
    fallbackLabel?: string;
    disableDeviceFallback?: boolean;
  }

  export interface LocalAuthenticationResult {
    success: boolean;
    error?: string;
  }

  export enum AuthenticationType {
    FINGERPRINT = 1,
    FACIAL_RECOGNITION = 2,
    IRIS = 3,
  }

  export function hasHardwareAsync(): Promise<boolean>;
  export function isEnrolledAsync(): Promise<boolean>;
  export function authenticateAsync(options?: LocalAuthenticationOptions): Promise<LocalAuthenticationResult>;
  export function supportedAuthenticationTypesAsync(): Promise<AuthenticationType[]>;
}

declare module 'expo-haptics' {
  export enum ImpactFeedbackStyle {
    Light = 'light',
    Medium = 'medium',
    Heavy = 'heavy'
  }

  export function impactAsync(style?: ImpactFeedbackStyle): Promise<void>;
  export function notificationAsync(type?: 'success' | 'warning' | 'error'): Promise<void>;
  export function selectionAsync(): Promise<void>;
}

declare module 'expo-device' {
  export interface Device {
    deviceName?: string;
    deviceType?: number;
    isDevice?: boolean;
  }

  export const deviceName: string | null;
  export const deviceType: number | null;
  export const isDevice: boolean;
}