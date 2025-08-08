/**
 * Type declarations for React Native Community modules
 * SalonX Tablet POS - Professional TypeScript Support
 */

import React from 'react';

declare module '@react-native-community/netinfo' {
  export interface NetInfoState {
    type: string;
    isConnected: boolean | null;
    isInternetReachable: boolean | null;
    details?: any;
  }

  export type NetInfoChangeHandler = (state: NetInfoState) => void;

  const NetInfo: {
    fetch(): Promise<NetInfoState>;
    addEventListener(listener: NetInfoChangeHandler): () => void;
  };
  export default NetInfo;
}

declare module '@react-native-netinfo' {
  export interface NetInfoState {
    type: string;
    isConnected: boolean | null;
    isInternetReachable: boolean | null;
    details?: any;
  }

  export type NetInfoChangeHandler = (state: NetInfoState) => void;

  const NetInfo: {
    fetch(): Promise<NetInfoState>;
    addEventListener(listener: NetInfoChangeHandler): () => void;
  };
  export default NetInfo;
}

declare module '@react-native-community/blur' {
  import { ViewProps } from 'react-native';

  export interface BlurViewProps extends ViewProps {
    blurType?: 'dark' | 'light' | 'xlight';
    blurAmount?: number;
    reducedTransparencyFallbackColor?: string;
  }

  export class BlurView extends React.Component<BlurViewProps> {}
}

declare module '@react-native-netinfo/NetInfo' {
  export interface NetInfoState {
    type: string;
    isConnected: boolean | null;
    isInternetReachable: boolean | null;
    details?: any;
  }

  export type NetInfoChangeHandler = (state: NetInfoState) => void;

  const NetInfo: {
    fetch(): Promise<NetInfoState>;
    addEventListener(listener: NetInfoChangeHandler): () => void;
  };
  export default NetInfo;
}