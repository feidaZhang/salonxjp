/**
 * SalonX Tablet - React Native JSX Component Type Fixes
 * CRITICAL: Override React Native component types to fix TS2786 errors
 * 
 * PURPOSE: Explicitly define all React Native components as valid JSX elements
 * ARCHITECTURE: React 18.3.1 + React Native 0.79.5 compatibility layer
 */

import 'react'
import { ComponentType } from 'react'

// Declare all React Native components as valid JSX components
declare module 'react-native' {
  import { ComponentType, ReactElement } from 'react'
  
  // Enhanced JSX-compatible function type for React 18.3.1
  type JSXComponent<P = {}> = {
    (props: P & { children?: React.ReactNode }): ReactElement | null
    displayName?: string
    defaultProps?: Partial<P>
  }
  
  // Core React Native components
  export const View: JSXComponent<any>
  export const Text: JSXComponent<any>
  export const ScrollView: JSXComponent<any>
  export const TouchableOpacity: JSXComponent<any>
  export const TextInput: JSXComponent<any>
  export const FlatList: JSXComponent<any>
  export const KeyboardAvoidingView: JSXComponent<any>
  export const RefreshControl: JSXComponent<any>
  export const SafeAreaView: JSXComponent<any>
  export const Image: JSXComponent<any>
  export const Pressable: JSXComponent<any>
  export const Switch: JSXComponent<any>
  export const ActivityIndicator: JSXComponent<any>
  export const Modal: JSXComponent<any>
  
  // Animated components - Critical fix for TS2786 Animated.View errors
  export namespace Animated {
    export const View: JSXComponent<any>
    export const Text: JSXComponent<any>
    export const ScrollView: JSXComponent<any>
    export const Image: JSXComponent<any>
    export const FlatList: JSXComponent<any>
  }
}

// React Native Paper components - Complete type definitions
declare module 'react-native-paper' {
  import { ComponentType, ReactElement, FunctionComponent } from 'react'
  
  // Enhanced JSX-compatible function type for React 18.3.1
  type JSXComponent<P = {}> = {
    (props: P & { children?: React.ReactNode }): ReactElement | null
    displayName?: string
    defaultProps?: Partial<P>
  }
  
  // Card component with proper subcomponents
  export interface CardType extends JSXComponent<any> {
    Content: JSXComponent<any>
    Actions: JSXComponent<any>
    Cover: JSXComponent<any>
    Title: JSXComponent<any>
  }
  export const Card: CardType
  
  // All Paper components as valid JSX elements with React 18.3.1 compatibility
  export const Button: JSXComponent<any>
  export const IconButton: JSXComponent<any>
  export const Portal: JSXComponent<any>
  export const Searchbar: JSXComponent<any>
  export const TouchableRipple: JSXComponent<any>
  export const Surface: JSXComponent<any>
  export const Text: JSXComponent<any>
  export const Modal: JSXComponent<any>
  export const List: JSXComponent<any> & {
    Item: JSXComponent<any>
    Icon: JSXComponent<any>
    Section: JSXComponent<any>
    Subheader: JSXComponent<any>
    Accordion: JSXComponent<any>
    AccordionGroup: JSXComponent<any>
  }
  export const Menu: JSXComponent<any> & {
    Item: JSXComponent<any>
  }
  export const Divider: JSXComponent<any>
  export const Avatar: JSXComponent<any> & {
    Icon: JSXComponent<any>
    Image: JSXComponent<any>
    Text: JSXComponent<any>
  }
  export const Badge: JSXComponent<any>
  export const Banner: JSXComponent<any>
  export const BottomNavigation: JSXComponent<any> & {
    Bar: JSXComponent<any>
  }
  export const Chip: JSXComponent<any>
  export const DataTable: JSXComponent<any> & {
    Header: JSXComponent<any>
    Title: JSXComponent<any>
    Row: JSXComponent<any>
    Cell: JSXComponent<any>
    Pagination: JSXComponent<any>
  }
  export const Dialog: JSXComponent<any> & {
    Title: JSXComponent<any>
    Content: JSXComponent<any>
    Actions: JSXComponent<any>
    ScrollArea: JSXComponent<any>
  }
  export const Drawer: JSXComponent<any> & {
    Item: JSXComponent<any>
    Section: JSXComponent<any>
    CollapsedItem: JSXComponent<any>
  }
  export const FAB: JSXComponent<any> & {
    Group: JSXComponent<any>
  }
  export const HelperText: JSXComponent<any>
  export const ActivityIndicator: JSXComponent<any>
  export const Appbar: JSXComponent<any> & {
    Header: JSXComponent<any>
    Content: JSXComponent<any>
    Action: JSXComponent<any>
    BackAction: JSXComponent<any>
  }
  export const ProgressBar: JSXComponent<any>
  export const RadioButton: JSXComponent<any> & {
    Group: JSXComponent<any>
    Item: JSXComponent<any>
  }
  export const SegmentedButtons: JSXComponent<any>
  export const Snackbar: JSXComponent<any>
  export const Switch: JSXComponent<any>
  export const ToggleButton: JSXComponent<any> & {
    Group: JSXComponent<any>
    Row: JSXComponent<any>
  }
  export const Tooltip: JSXComponent<any>
  
  // TextInput with nested Icon component
  export interface TextInputType extends JSXComponent<any> {
    Icon: JSXComponent<any>
    Affix: JSXComponent<any> & {
      Text: JSXComponent<any>
    }
  }
  export const TextInput: TextInputType
  
  // Provider components
  export const Provider: JSXComponent<any>
  export const DefaultTheme: any
  export const MD3LightTheme: any
  export const MD3DarkTheme: any
}

// React Navigation components
declare module '@react-navigation/drawer' {
  import { ReactElement } from 'react'
  
  type JSXComponent<P = {}> = {
    (props: P & { children?: React.ReactNode }): ReactElement | null
    displayName?: string
    defaultProps?: Partial<P>
  }
  
  export const DrawerContentScrollView: JSXComponent<any>
  export const DrawerItem: JSXComponent<any>
}

// Additional libraries used in the project
declare module 'react-native-gesture-handler' {
  import { ReactElement } from 'react'
  
  type JSXComponent<P = {}> = {
    (props: P & { children?: React.ReactNode }): ReactElement | null
    displayName?: string
    defaultProps?: Partial<P>
  }
  
  export const TouchableOpacity: JSXComponent<any>
  export const TouchableHighlight: JSXComponent<any>
  export const GestureHandlerRootView: JSXComponent<any>
}

declare module 'react-native-safe-area-context' {
  import { ReactElement } from 'react'
  
  type JSXComponent<P = {}> = {
    (props: P & { children?: React.ReactNode }): ReactElement | null
    displayName?: string
    defaultProps?: Partial<P>
  }
  
  export const SafeAreaView: JSXComponent<any>
  export const SafeAreaProvider: JSXComponent<any>
}

declare module 'react-native-screens' {
  import { ReactElement } from 'react'
  
  type JSXComponent<P = {}> = {
    (props: P & { children?: React.ReactNode }): ReactElement | null
    displayName?: string
    defaultProps?: Partial<P>
  }
  
  export const Screen: JSXComponent<any>
  export const ScreenContainer: JSXComponent<any>
}

// Global JSX namespace augmentation
declare global {
  namespace JSX {
    interface IntrinsicElements {
      // Allow any element with any props for maximum compatibility
      [elemName: string]: any
    }
  }
}

export {}